package com.eduprajna.service;

import com.eduprajna.entity.*;
import com.eduprajna.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

/**
 * OrderService handles order creation and management
 * All order operations are transactional to ensure data consistency
 */
@Service
public class OrderService {
    private static final Logger logger = LoggerFactory.getLogger(OrderService.class);
    
    private final OrderRepository orderRepo;
    private final CartItemRepository cartRepo;
    private final CheckoutSelectionRepository selectionRepo;
    private final AddressRepository addressRepo;
    private final com.eduprajna.repository.ProductRepository productRepo;
    private final ReturnRequestRepository returnRequestRepo;
    private final RefundRepository refundRepo;
    private final CancelledOrderDetailsRepository cancelledOrderDetailsRepo;
    
    @Autowired
    private EmailService emailService;

    public OrderService(OrderRepository orderRepo, CartItemRepository cartRepo, 
                       CheckoutSelectionRepository selectionRepo, AddressRepository addressRepo,
                       com.eduprajna.repository.ProductRepository productRepo,
                       ReturnRequestRepository returnRequestRepo, RefundRepository refundRepo,
                       CancelledOrderDetailsRepository cancelledOrderDetailsRepo) {
        this.orderRepo = orderRepo;
        this.cartRepo = cartRepo;
        this.selectionRepo = selectionRepo;
        this.addressRepo = addressRepo;
        this.productRepo = productRepo;
        this.returnRequestRepo = returnRequestRepo;
        this.refundRepo = refundRepo;
        this.cancelledOrderDetailsRepo = cancelledOrderDetailsRepo;
    }

    /**
     * Place order transactionally
     * This method creates an order from cart items and clears the cart
     * All operations are wrapped in a transaction for data consistency
     */
    @Transactional
    public Order placeOrder(User user) {
        logger.debug("Placing order for user: {}", user.getEmail());
        
        // 1. Get cart items
        List<CartItem> cart = cartRepo.findByUser(user);
        if (cart.isEmpty()) {
            throw new IllegalStateException("Cart is empty");
        }
        logger.debug("Found {} items in cart for user: {}", cart.size(), user.getEmail());
        
        // 1b. Validate stock availability for all items before proceeding
        for (CartItem ci : cart) {
            Product product = ci.getProduct();
            int qty = ci.getQuantity() != null ? ci.getQuantity() : 0;
            if (qty <= 0) {
                throw new IllegalStateException("Invalid quantity for product: " + product.getName());
            }
            
            // Check variant-specific stock if variant selected
            if (ci.getVariantId() != null && ci.getVariantId() > 0) {
                ProductVariant variant = product.getVariants().stream()
                    .filter(v -> v.getId().equals(ci.getVariantId()))
                    .findFirst()
                    .orElse(null);
                if (variant == null) {
                    throw new IllegalStateException("Variant not found for product: " + product.getName());
                }
                int available = variant.getStockQuantity() != null ? variant.getStockQuantity() : 0;
                if (available < qty) {
                    throw new IllegalStateException("Insufficient stock for variant: " + variant.getColor() + " of " + product.getName());
                }
            } else {
                // Fall back to product-level stock if no variant
                int available = product.getStockQuantity() != null ? product.getStockQuantity() : 0;
                if (available < qty) {
                    throw new IllegalStateException("Insufficient stock for product: " + product.getName());
                }
            }
        }
        
        // 2. Get checkout selection
        CheckoutSelection selection = selectionRepo.findByUser(user)
            .orElseThrow(() -> new IllegalStateException("No checkout selection found"));
        
        // 3. Get selected address
        Address address = addressRepo.findById(selection.getAddressId())
            .orElseThrow(() -> new IllegalStateException("Selected address not found"));
        
        // 4. Create order
        Order order = new Order();
        order.setUser(user);
        order.setDeliveryOption(selection.getDeliveryOption());
        order.setPaymentMethod(selection.getPaymentMethod());
        
        // 5. Create shipping snapshot
        ShippingSnapshot shippingSnapshot = new ShippingSnapshot();
        shippingSnapshot.setName(address.getName());
        shippingSnapshot.setPhone(address.getPhone());
        shippingSnapshot.setStreet(address.getStreet());
        shippingSnapshot.setCity(address.getCity());
        shippingSnapshot.setState(address.getState());
        shippingSnapshot.setPincode(address.getPincode());
        shippingSnapshot.setLandmark(address.getLandmark());
        shippingSnapshot.setAddressType(address.getAddressType());
        order.setShipping(shippingSnapshot);
        
        // 6. Calculate totals
        double subtotal = cart.stream()
            .mapToDouble(ci -> (ci.getPriceAtAdd() != null ? ci.getPriceAtAdd() : 0.0) * ci.getQuantity())
            .sum();
        double shippingFee = "express".equalsIgnoreCase(selection.getDeliveryOption()) ? 100.0 : 50.0;
        double total = subtotal + shippingFee;
        
        order.setSubtotal(subtotal);
        order.setShippingFee(shippingFee);
        order.setTotal(total);
        
        // 7. Create order items
        List<OrderItem> orderItems = cart.stream().map(cartItem -> {
            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setProduct(cartItem.getProduct());
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setPrice(cartItem.getPriceAtAdd());
            orderItem.setVariantId(cartItem.getVariantId());
            orderItem.setVariantName(cartItem.getVariantName());
            orderItem.setSize(cartItem.getSize());
            // Decrement stock for the purchased product/variant
            Product product = cartItem.getProduct();
            int qty = cartItem.getQuantity() != null ? cartItem.getQuantity() : 0;
            if (cartItem.getVariantId() != null && cartItem.getVariantId() > 0) {
                // Decrement variant-specific stock
                ProductVariant variant = product.getVariants().stream()
                    .filter(v -> v.getId().equals(cartItem.getVariantId()))
                    .findFirst()
                    .orElse(null);
                if (variant != null) {
                    int available = variant.getStockQuantity() != null ? variant.getStockQuantity() : 0;
                    int newQty = Math.max(available - qty, 0);
                    variant.setStockQuantity(newQty);
                    variant.setInStock(newQty > 0);
                    productRepo.save(product);
                    logger.debug("Decremented variant stock: {} -> {}", variant.getId(), newQty);
                }
            } else {
                // Decrement product-level stock
                int available = product.getStockQuantity() != null ? product.getStockQuantity() : 0;
                int newQty = Math.max(available - qty, 0);
                product.setStockQuantity(newQty);
                product.setInStock(newQty > 0);
                productRepo.save(product);
                logger.debug("Decremented product stock: {} -> {}", product.getId(), newQty);
            }
            return orderItem;
        }).collect(Collectors.toList());
        order.setItems(orderItems);
        
        // 8. Save order
        Order savedOrder = orderRepo.save(order);
        logger.info("Order created with ID: {} for user: {}", savedOrder.getId(), user.getEmail());
        
        // 9. Send order confirmation email
        try {
            emailService.sendOrderConfirmationEmail(
                user.getEmail(), 
                user.getName(), 
                savedOrder.getId().toString(), 
                String.format("%.2f", savedOrder.getTotal())
            );
        } catch (Exception e) {
            logger.error("Failed to send order confirmation email for order: {}", savedOrder.getId(), e);
            // Don't fail the order if email fails
        }
        
        // 10. Clear cart after successful order creation
        cartRepo.deleteByUser(user);
        logger.info("Cart cleared for user: {}", user.getEmail());
        
        // 11. Update user's order count
        user.incrementTotalOrders();
        
        return savedOrder;
    }

    /**
     * Place an order for online payment after signature verification
     * This method doesn't require cart items as they are already stored in checkout selection
     * @param user The user placing the order
     * @return The created order
     */
    @Transactional
    public Order placeOrderForOnlinePayment(User user) {
        logger.debug("Placing order for online payment user: {}", user.getEmail());
        
        // Get checkout selection with totals
        CheckoutSelection selection = selectionRepo.findByUser(user)
            .orElseThrow(() -> new IllegalStateException("No checkout selection found"));
        
        // Get selected address
        Address address = addressRepo.findById(selection.getAddressId())
            .orElseThrow(() -> new IllegalStateException("Selected address not found"));
        
        // Create order using checkout selection data
        Order order = new Order();
        order.setUser(user);
        order.setDeliveryOption(selection.getDeliveryOption());
        order.setPaymentMethod(selection.getPaymentMethod());
        
        // Create shipping snapshot
        ShippingSnapshot shippingSnapshot = new ShippingSnapshot();
        shippingSnapshot.setName(address.getName());
        shippingSnapshot.setPhone(address.getPhone());
        shippingSnapshot.setStreet(address.getStreet());
        shippingSnapshot.setCity(address.getCity());
        shippingSnapshot.setState(address.getState());
        shippingSnapshot.setPincode(address.getPincode());
        shippingSnapshot.setLandmark(address.getLandmark());
        shippingSnapshot.setAddressType(address.getAddressType());
        order.setShipping(shippingSnapshot);
        
        // Use totals from checkout selection
        Double subtotal = selection.getSubtotal();
        Double shippingFee = selection.getShippingFee();
        Double total = selection.getTotal();
        
        if (subtotal == null || shippingFee == null || total == null) {
            throw new IllegalStateException("Order totals not found in checkout selection");
        }
        
        order.setSubtotal(subtotal);
        order.setShippingFee(shippingFee);
        order.setTotal(total);
        
        // Try to get cart items if they still exist, otherwise create empty order
        List<CartItem> cart = cartRepo.findByUser(user);
        
        if (!cart.isEmpty()) {
            // Create order items from cart
            List<OrderItem> orderItems = cart.stream().map(cartItem -> {
                OrderItem orderItem = new OrderItem();
                orderItem.setOrder(order);
                orderItem.setProduct(cartItem.getProduct());
                orderItem.setQuantity(cartItem.getQuantity());
                orderItem.setPrice(cartItem.getPriceAtAdd());
                orderItem.setVariantId(cartItem.getVariantId());
                orderItem.setVariantName(cartItem.getVariantName());
                
                // Decrement stock for the purchased product/variant
                Product product = cartItem.getProduct();
                int qty = cartItem.getQuantity() != null ? cartItem.getQuantity() : 0;
                
                if (cartItem.getVariantId() != null && cartItem.getVariantId() > 0) {
                    // Decrement variant-specific stock
                    ProductVariant variant = product.getVariants().stream()
                        .filter(v -> v.getId().equals(cartItem.getVariantId()))
                        .findFirst()
                        .orElse(null);
                    if (variant != null) {
                        int available = variant.getStockQuantity() != null ? variant.getStockQuantity() : 0;
                        int newQty = Math.max(available - qty, 0);
                        variant.setStockQuantity(newQty);
                        variant.setInStock(newQty > 0);
                        productRepo.save(product);
                        logger.debug("Decremented variant stock (online): {} -> {}", variant.getId(), newQty);
                    }
                } else {
                    // Decrement product-level stock
                    int available = product.getStockQuantity() != null ? product.getStockQuantity() : 0;
                    int newQty = Math.max(available - qty, 0);
                    product.setStockQuantity(newQty);
                    product.setInStock(newQty > 0);
                    productRepo.save(product);
                    logger.debug("Decremented product stock (online): {} -> {}", product.getId(), newQty);
                }
                return orderItem;
            }).collect(Collectors.toList());
            order.setItems(orderItems);
            
            // Clear cart after order creation
            cartRepo.deleteByUser(user);
            logger.info("Cart cleared for user: {}", user.getEmail());
        } else {
            logger.warn("No cart items found for online payment order, creating empty order items list");
            order.setItems(new ArrayList<>());
        }
        
        // Save order
        Order savedOrder = orderRepo.save(order);
        logger.info("Online payment order created with ID: {} for user: {}", savedOrder.getId(), user.getEmail());
        
        // Update user's order count
        user.incrementTotalOrders();
        
        return savedOrder;
    }

    /**
     * Get all orders for a specific user, ordered by creation date (newest first)
     * @param user The user to get orders for
     * @return List of orders for the user
     */
    public List<Order> getUserOrders(User user) { 
        return orderRepo.findByUserOrderByCreatedAtDesc(user); 
    }
    
    /**
     * Get all orders in the system, ordered by creation date (newest first)
     * @return List of all orders
     */
    public List<Order> getAllOrders() { 
        return orderRepo.findAll().stream()
            .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
            .collect(Collectors.toList());
    }
    
    /**
     * Update the status of an order
     * @param orderId The ID of the order to update
     * @param status The new status
     * @return The updated order
     * @throws RuntimeException if order is not found
     */
    public Order updateStatus(Long orderId, String status) {
        Order order = orderRepo.findById(orderId)
            .orElseThrow(() -> new RuntimeException("Order not found with ID: " + orderId));
        
        String oldStatus = order.getStatus();
        order.setStatus(status);
        order.setStatusUpdatedAt(java.time.OffsetDateTime.now());
        if ("delivered".equalsIgnoreCase(status) && order.getDeliveredAt() == null) {
            order.setDeliveredAt(java.time.OffsetDateTime.now());
        }
        Order updatedOrder = orderRepo.save(order);
        
        logger.info("Order {} status updated from '{}' to '{}'", orderId, oldStatus, status);
        
        // Send order status update email
        try {
            User user = order.getUser();
            if (user != null && user.getEmail() != null) {
                emailService.sendOrderStatusEmail(
                    user.getEmail(),
                    user.getName(),
                    orderId.toString(),
                    status
                );
            }
        } catch (Exception e) {
            logger.error("Failed to send order status email for order: {}", orderId, e);
            // Don't fail the status update if email fails
        }
        
        return updatedOrder;
    }
    
    /**
     * Get order by ID with all details
     * @param orderId The ID of the order
     * @return The order with all details
     * @throws RuntimeException if order is not found
     */
    public Order getOrderById(Long orderId) {
        return orderRepo.findById(orderId)
            .orElseThrow(() -> new RuntimeException("Order not found with ID: " + orderId));
    }
    
    /**
     * Get orders by status
     * @param status The status to filter by
     * @return List of orders with the specified status
     */
    public List<Order> getOrdersByStatus(String status) {
        return orderRepo.findByStatusOrderByCreatedAtDesc(status);
    }
    
    /**
     * Get orders for a user by status
     * @param user The user to get orders for
     * @param status The status to filter by
     * @return List of orders for the user with the specified status
     */
    public List<Order> getUserOrdersByStatus(User user, String status) {
        return orderRepo.findByUserAndStatusOrderByCreatedAtDesc(user, status);
    }
    
    /**
     * Get order statistics
     * @return Map containing order statistics
     */
    public java.util.Map<String, Object> getOrderStatistics() {
        java.util.Map<String, Object> stats = new java.util.HashMap<>();
        stats.put("totalOrders", orderRepo.count());
        stats.put("pendingOrders", orderRepo.countByStatus("pending"));
        stats.put("shippedOrders", orderRepo.countByStatus("shipped"));
        stats.put("deliveredOrders", orderRepo.countByStatus("delivered"));
        stats.put("totalRevenue", orderRepo.getTotalRevenue());
        return stats;
    }

    /**
     * Cancel an order and process refund if payment was online
     * @param orderId The ID of the order to cancel
     * @param reason The reason for cancellation
     * @return The cancelled order
     * @throws RuntimeException if order cannot be cancelled
     */
    @Transactional
    public Order cancelOrder(Long orderId, String reason) {
        return cancelOrder(orderId, reason, null, null, null, null, null, null);
    }

    /**
     * Cancel an order with refund details
     * @param orderId The ID of the order to cancel
     * @param reason The reason for cancellation
     * @param refundMode UPI or BANK_TRANSFER
     * @param upiId Customer's UPI ID (if refundMode is UPI)
     * @param bankAccountHolder Bank account holder name
     * @param bankAccountNumber Bank account number
     * @param bankIfscCode Bank IFSC code
     * @param bankName Bank name
     * @return The cancelled order
     * @throws RuntimeException if order cannot be cancelled
     */
    @Transactional
    public Order cancelOrder(Long orderId, String reason, String refundMode, String upiId, 
                            String bankAccountHolder, String bankAccountNumber, 
                            String bankIfscCode, String bankName) {
        logger.info("🔴 OrderService.cancelOrder() called - orderId: {}, reason: {}, refundMode: {}", orderId, reason, refundMode);
        
        Order order = orderRepo.findById(orderId)
            .orElseThrow(() -> new RuntimeException("Order not found with ID: " + orderId));
        
        logger.info("✅ Order found: {}, current status: {}, payment method: {}", order.getId(), order.getStatus(), order.getPaymentMethod());
        
        // Check if order can be cancelled
        String status = order.getStatus() != null ? order.getStatus().toLowerCase() : "";
        if ("delivered".equals(status) || "cancelled".equals(status)) {
            throw new RuntimeException("Cannot cancel order with status: " + status + ". Only pending and processing orders can be cancelled.");
        }
        
        // Set order status to cancelled
        order.setStatus("cancelled");
        order.setStatusUpdatedAt(java.time.OffsetDateTime.now());
        
        // Restore stock for all items
        for (OrderItem item : order.getItems()) {
            Product product = item.getProduct();
            int qty = item.getQuantity() != null ? item.getQuantity() : 0;
            
            if (item.getVariantId() != null && item.getVariantId() > 0) {
                // Restore variant-specific stock
                ProductVariant variant = product.getVariants().stream()
                    .filter(v -> v.getId().equals(item.getVariantId()))
                    .findFirst()
                    .orElse(null);
                if (variant != null) {
                    int available = variant.getStockQuantity() != null ? variant.getStockQuantity() : 0;
                    int newQty = available + qty;
                    variant.setStockQuantity(newQty);
                    variant.setInStock(true);
                    productRepo.save(product);
                    logger.debug("Restored variant stock: {} -> {}", variant.getId(), newQty);
                }
            } else {
                // Restore product-level stock
                int available = product.getStockQuantity() != null ? product.getStockQuantity() : 0;
                int newQty = available + qty;
                product.setStockQuantity(newQty);
                product.setInStock(true);
                productRepo.save(product);
                logger.debug("Restored product stock: {} -> {}", product.getId(), newQty);
            }
        }
        
        Order cancelledOrder = orderRepo.save(order);
        logger.info("💾 Order status saved to 'cancelled'");
        
        // Store or update cancelled order details (avoid unique constraint violation on order_id)
        CancelledOrderDetails cancelDetails = cancelledOrderDetailsRepo.findByOrderId(orderId)
            .orElse(new CancelledOrderDetails());
        cancelDetails.setOrder(order);
        cancelDetails.setCancellationReason(reason != null && !reason.isEmpty() ? reason : "User requested cancellation");
        cancelDetails.setRefundMode(refundMode);
        cancelDetails.setUpiId(upiId);
        cancelDetails.setBankAccountHolder(bankAccountHolder);
        cancelDetails.setBankAccountNumber(bankAccountNumber);
        cancelDetails.setBankIfscCode(bankIfscCode);
        cancelDetails.setBankName(bankName);
        cancelDetails.setRefundAmount(order.getTotal());
        cancelDetails.setCancelledAt(java.time.OffsetDateTime.now());
        
        CancelledOrderDetails savedCancelDetails = cancelledOrderDetailsRepo.save(cancelDetails);
        logger.info("📊 Saved/Updated CancelledOrderDetails ID: {} for order: {}", savedCancelDetails.getId(), orderId);
        
        // If order was paid through online payment, create automatic refund record
        String paymentMethod = order.getPaymentMethod() != null ? order.getPaymentMethod().toLowerCase() : "";
        logger.info("💳 Payment method: '{}', is COD: {}", paymentMethod, paymentMethod.equals("cod"));
        
        if (!paymentMethod.equals("cod") && !paymentMethod.isEmpty()) {
            logger.info("🔄 Creating automatic refund for online payment order: {}", orderId);
            
            // Create a return request for the cancellation
            ReturnRequest returnRequest = new ReturnRequest();
            returnRequest.setOrder(order);
            returnRequest.setReason("Order cancelled by customer - " + (reason != null && !reason.isEmpty() ? reason : "No reason provided"));
            returnRequest.setStatus("RETURN_APPROVED");
            returnRequest.setApprovedAt(java.time.OffsetDateTime.now());
            returnRequest.setRequestedAt(java.time.OffsetDateTime.now());
            returnRequest.setPickupName(order.getShipping().getName());
            returnRequest.setPickupPhone(order.getShipping().getPhone());
            returnRequest.setPickupStreet(order.getShipping().getStreet());
            returnRequest.setPickupCity(order.getShipping().getCity());
            returnRequest.setPickupState(order.getShipping().getState());
            returnRequest.setPickupPincode(order.getShipping().getPincode());
            returnRequest.setAttachmentsJson("[]");
            returnRequest.setNotes("Automatic refund initiated due to order cancellation");
            
            ReturnRequest savedReturn = returnRequestRepo.save(returnRequest);
            logger.info("📋 Created ReturnRequest ID: {} for order: {}", savedReturn.getId(), orderId);
            
            // Create refund record
            Refund refund = new Refund();
            refund.setReturnRequest(savedReturn);
            refund.setAmount(order.getTotal());
            // Prefer customer's chosen refund mode if provided; otherwise default to original payment method
            String normalizedRefundMode = refundMode != null ? refundMode.trim().toLowerCase() : "";
            if (!normalizedRefundMode.isEmpty()) {
                refund.setPaymentMode(normalizedRefundMode);
            } else {
                refund.setPaymentMode(paymentMethod);
            }
            // Carry forward UPI ID captured during cancellation so admin sees it pre-filled
            refund.setUpiId(upiId);
            refund.setOriginalPaymentMethod(paymentMethod);
            // Set transaction id from original payment if available (e.g., Razorpay)
            try {
                if (order.getRazorpayPaymentId() != null && !order.getRazorpayPaymentId().isEmpty()) {
                    refund.setTransactionId(order.getRazorpayPaymentId());
                }
            } catch (Exception ignore) {}
            refund.setRefundStatus("INITIATED");
            refund.setCreatedAt(java.time.OffsetDateTime.now());
            
            Refund savedRefund = refundRepo.save(refund);
            logger.info("💰 Created Refund ID: {} for order: {}", savedRefund.getId(), orderId);
            
            // Update order with refund information
            order.setRefundStatus("PENDING");
            order.setRefundAmount(order.getTotal());
            cancelledOrder = orderRepo.save(order);
            logger.info("✅ Order refund status set to PENDING");
        } else {
            logger.info("⏭️  Skipping refund creation - COD payment");
        }
        
        // Send cancellation email
        try {
            emailService.sendOrderCancellationEmail(
                order.getUser().getEmail(),
                order.getUser().getName(),
                orderId.toString(),
                reason != null && !reason.isEmpty() ? reason : "User requested cancellation"
            );
            logger.info("📧 Cancellation email sent");
        } catch (Exception e) {
            logger.error("Failed to send order cancellation email for order: {}", orderId, e);
            // Don't fail the cancellation if email fails
        }
        
        logger.info("🎉 Order cancellation completed successfully for order: {}", orderId);
        return cancelledOrder;
    }

        /**
         * Get all cancelled orders (admin)
         * @return List of all cancelled orders with details
         */
        public List<CancelledOrderDetails> getAllCancelledOrders() {
            return cancelledOrderDetailsRepo.findAllOrdered();
        }

        /**
         * Get cancelled orders by refund status (admin)
         * @param status The refund status to filter by
         * @return List of cancelled orders with specified refund status
         */
        public List<CancelledOrderDetails> getCancelledOrdersByStatus(String status) {
            return cancelledOrderDetailsRepo.findByRefundStatus(status);
        }

        /**
         * Get cancelled orders for a specific user
         * @param email User's email
         * @return List of cancelled orders for the user
         */
        public List<CancelledOrderDetails> getUserCancelledOrders(String email) {
            return cancelledOrderDetailsRepo.findByUserEmail(email);
        }
}
