package com.eduprajna.service;

import com.eduprajna.entity.Order;
import com.eduprajna.entity.OrderItem;
import com.eduprajna.entity.ReturnRequest;
import com.eduprajna.entity.ReversePickup;
import com.eduprajna.entity.Refund;
import com.eduprajna.entity.ShippingSnapshot;
import com.eduprajna.repository.OrderRepository;
import com.eduprajna.repository.ReturnRequestRepository;
import com.eduprajna.repository.ReversePickupRepository;
import com.eduprajna.repository.RefundRepository;
import com.eduprajna.entity.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class ReturnService {
    private final ReturnRequestRepository returnRepo;
    private final OrderRepository orderRepo;
    private final ReversePickupRepository pickupRepo;
    private final RefundRepository refundRepo;
    private final RazorpayService razorpayService;

    @Autowired
    public ReturnService(ReturnRequestRepository returnRepo, OrderRepository orderRepo,
                         ReversePickupRepository pickupRepo, RefundRepository refundRepo,
                         RazorpayService razorpayService) {
        this.returnRepo = returnRepo;
        this.orderRepo = orderRepo;
        this.pickupRepo = pickupRepo;
        this.refundRepo = refundRepo;
        this.razorpayService = razorpayService;
    }

    public List<ReturnRequest> getUserReturns(User user) {
        return returnRepo.findByOrder_UserOrderByRequestedAtDesc(user);
    }

    public List<ReturnRequest> getAllReturns() {
        return returnRepo.findAllWithOrder();
    }

    public List<Refund> getAllRefunds() {
        return refundRepo.findAllWithDetails();
    }

    public List<Refund> getRefundsByStatus(String status) {
        return refundRepo.findByRefundStatusOrderByCreatedAtDesc(status);
    }

    @Transactional
    public ReturnRequest createReturn(Long orderId, String reason, String attachmentsJson,
                                      String pickupName, String pickupPhone, String pickupStreet,
                                      String pickupCity, String pickupState, String pickupPincode,
                                      Long productId, String notes) {
        Order order = orderRepo.findById(orderId)
            .orElseThrow(() -> new RuntimeException("Order not found: " + orderId));

        if (!"delivered".equalsIgnoreCase(order.getStatus())) {
            throw new IllegalStateException("Return allowed only for delivered orders");
        }

        ReturnRequest rr = new ReturnRequest();
        rr.setOrder(order);
        rr.setReason(reason);
        rr.setAttachmentsJson(attachmentsJson);
        rr.setPickupName(pickupName);
        rr.setPickupPhone(pickupPhone);
        rr.setPickupStreet(pickupStreet);
        rr.setPickupCity(pickupCity);
        rr.setPickupState(pickupState);
        rr.setPickupPincode(pickupPincode);
        rr.setProductId(productId);
        rr.setNotes(notes);
        rr.setStatus("REQUESTED");
        return returnRepo.save(rr);
    }

    @Transactional
    public ReturnRequest approveReturn(Long returnId) {
        ReturnRequest rr = returnRepo.findById(returnId)
            .orElseThrow(() -> new RuntimeException("Return not found: " + returnId));

        Order originalOrder = rr.getOrder();
        User user = originalOrder.getUser();

        // Check if user has exceeded return limit (2 returns allowed)
        if (user.getReturnCount() >= 2) {
            throw new IllegalStateException("Return limit exceeded. Maximum 2 returns allowed per customer.");
        }

        // Create replacement order with same items
        Order replacementOrder = new Order();
        replacementOrder.setUser(user);
        replacementOrder.setStatus("processing");
        replacementOrder.setDeliveryOption(originalOrder.getDeliveryOption());
        replacementOrder.setPaymentMethod("replacement");
        replacementOrder.setSubtotal(originalOrder.getSubtotal());
        replacementOrder.setShippingFee(0.0); // Free shipping for replacement
        replacementOrder.setTotal(originalOrder.getSubtotal());
        replacementOrder.setCreatedAt(OffsetDateTime.now());
        replacementOrder.setStatusUpdatedAt(OffsetDateTime.now());
        
        // Copy shipping details
        ShippingSnapshot originalShipping = originalOrder.getShipping();
        ShippingSnapshot newShipping = new ShippingSnapshot();
        newShipping.setName(originalShipping.getName());
        newShipping.setPhone(originalShipping.getPhone());
        newShipping.setStreet(originalShipping.getStreet());
        newShipping.setCity(originalShipping.getCity());
        newShipping.setState(originalShipping.getState());
        newShipping.setPincode(originalShipping.getPincode());
        newShipping.setLandmark(originalShipping.getLandmark());
        replacementOrder.setShipping(newShipping);
        
        // Copy order items
        List<OrderItem> newItems = new ArrayList<>();
        for (OrderItem originalItem : originalOrder.getItems()) {
            OrderItem newItem = new OrderItem();
            newItem.setOrder(replacementOrder);
            newItem.setProduct(originalItem.getProduct());
            newItem.setVariantId(originalItem.getVariantId());
            newItem.setVariantName(originalItem.getVariantName());
            newItem.setPrice(originalItem.getPrice());
            newItem.setQuantity(originalItem.getQuantity());
            newItems.add(newItem);
        }
        replacementOrder.setItems(newItems);
        
        // Save replacement order
        Order savedReplacementOrder = orderRepo.save(replacementOrder);
        
        // Link original order to replacement order
        originalOrder.setReplacementOrderId(savedReplacementOrder.getId());
        orderRepo.save(originalOrder);
        
        // Increment user's return count
        user.incrementReturnCount();
        
        // Update return request status
        rr.setStatus("RETURN_APPROVED");
        rr.setApprovedAt(OffsetDateTime.now());
        return returnRepo.save(rr);
    }

    @Transactional
    public ReturnRequest rejectReturn(Long returnId, String reason) {
        ReturnRequest rr = returnRepo.findById(returnId)
            .orElseThrow(() -> new RuntimeException("Return not found: " + returnId));
        
        // Mark order as return rejected to prevent future return attempts
        Order order = rr.getOrder();
        order.setReturnRejected(true);
        orderRepo.save(order);
        
        rr.setStatus("RETURN_REJECTED");
        rr.setNotes(reason);
        return returnRepo.save(rr);
    }

    @Transactional
    public ReversePickup schedulePickup(Long returnId, String courierName, String awb) {
        ReturnRequest rr = returnRepo.findById(returnId)
            .orElseThrow(() -> new RuntimeException("Return not found: " + returnId));
        ReversePickup rp = new ReversePickup();
        rp.setReturnRequest(rr);
        rp.setCourierName(courierName);
        rp.setAwbNumber(awb);
        rp.setPickupStatus("PICKUP_SCHEDULED");
        rp = pickupRepo.save(rp);
        rr.setStatus("PICKUP_SCHEDULED");
        returnRepo.save(rr);
        return rp;
    }

    @Transactional
    public Refund processRefundById(Long refundId, String paymentMode, String txnId, String upiId) {
        Refund refund = refundRepo.findById(refundId)
            .orElseThrow(() -> new RuntimeException("Refund not found: " + refundId));

        ReturnRequest rr = refund.getReturnRequest();
        Order order = rr.getOrder();

        // Instantly mark refund as completed
        refund.setPaymentMode(paymentMode);
        refund.setTransactionId(txnId);
        refund.setUpiId(upiId);
        refund.setRefundStatus("COMPLETED");
        refund.setCompletedAt(OffsetDateTime.now());
        refund = refundRepo.save(refund);

        rr.setStatus("REFUND_COMPLETED");
        returnRepo.save(rr);
        order.setRefundStatus("COMPLETED");
        order.setStatus("refunded");
        orderRepo.save(order);

        return refund;
    }

    @Transactional
    public Refund completeRefund(Long returnId, Double amount, String paymentMode, String txnId, String upiId) {
        ReturnRequest rr = returnRepo.findById(returnId)
            .orElseThrow(() -> new RuntimeException("Return not found: " + returnId));
        
        Order order = rr.getOrder();
        
        // Create refund record
        Refund refund = new Refund();

        refund.setReturnRequest(rr);
        // ...existing code...
        return refund;
    }

}
