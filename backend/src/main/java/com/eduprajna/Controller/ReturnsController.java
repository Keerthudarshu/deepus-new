package com.eduprajna.Controller;

import com.eduprajna.dto.OrderDTO;
import com.eduprajna.entity.ReturnRequest;
import com.eduprajna.entity.ReversePickup;
import com.eduprajna.entity.Refund;
import com.eduprajna.entity.User;
import com.eduprajna.service.ReturnService;
import com.eduprajna.service.UserService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/returns")
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000"}, allowCredentials = "true")
public class ReturnsController {
    private static final Logger logger = LoggerFactory.getLogger(ReturnsController.class);
    private final ReturnService returnService;
    private final UserService userService;

    public ReturnsController(ReturnService returnService, UserService userService) {
        this.returnService = returnService;
        this.userService = userService;
    }

    @GetMapping("/user")
    public ResponseEntity<?> getUserReturns(@RequestParam("email") String email) {
        User user = userService.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
        List<com.eduprajna.entity.ReturnRequest> list = returnService.getUserReturns(user);
        return ResponseEntity.ok(list);
    }

    @GetMapping("/admin/all")
    public ResponseEntity<?> getAllReturns() {
        try {
            List<ReturnRequest> list = returnService.getAllReturns();
            return ResponseEntity.ok(list);
        } catch (Exception e) {
            logger.error("Error fetching all returns", e);
            return ResponseEntity.status(500).body(Map.of("error", "Failed to fetch returns: " + e.getMessage()));
        }
    }

    @GetMapping("/admin/refunds/all")
    public ResponseEntity<?> getAllRefunds() {
        try {
            List<Refund> list = returnService.getAllRefunds();
            return ResponseEntity.ok(list);
        } catch (Exception e) {
            logger.error("Error fetching all refunds", e);
            return ResponseEntity.status(500).body(Map.of("error", "Failed to fetch refunds: " + e.getMessage()));
        }
    }

    @GetMapping("/admin/refunds/status/{status}")
    public ResponseEntity<?> getRefundsByStatus(@PathVariable String status) {
        try {
            List<Refund> list = returnService.getRefundsByStatus(status);
            return ResponseEntity.ok(list);
        } catch (Exception e) {
            logger.error("Error fetching refunds by status", e);
            return ResponseEntity.status(500).body(Map.of("error", "Failed to fetch refunds: " + e.getMessage()));
        }
    }

    @PostMapping("")
    public ResponseEntity<?> createReturn(@RequestBody Map<String, Object> body) {
        try {
            Long orderId = Long.valueOf(String.valueOf(body.get("orderId")));
            String reason = String.valueOf(body.getOrDefault("reason", ""));
            String attachmentsJson = String.valueOf(body.getOrDefault("attachmentsJson", "[]"));
            String pickupName = String.valueOf(body.getOrDefault("pickupName", ""));
            String pickupPhone = String.valueOf(body.getOrDefault("pickupPhone", ""));
            String pickupStreet = String.valueOf(body.getOrDefault("pickupStreet", ""));
            String pickupCity = String.valueOf(body.getOrDefault("pickupCity", ""));
            String pickupState = String.valueOf(body.getOrDefault("pickupState", ""));
            String pickupPincode = String.valueOf(body.getOrDefault("pickupPincode", ""));
            Long productId = body.get("productId") != null ? Long.valueOf(String.valueOf(body.get("productId"))) : null;
            String notes = String.valueOf(body.getOrDefault("notes", ""));

            ReturnRequest rr = returnService.createReturn(orderId, reason, attachmentsJson,
                pickupName, pickupPhone, pickupStreet, pickupCity, pickupState, pickupPincode,
                productId, notes);
            return ResponseEntity.ok(rr);
        } catch (Exception e) {
            logger.error("Create return failed", e);
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/{returnId}/approve")
    public ResponseEntity<?> approve(@PathVariable Long returnId) {
        ReturnRequest rr = returnService.approveReturn(returnId);
        return ResponseEntity.ok(rr);
    }

    @PostMapping("/{returnId}/reject")
    public ResponseEntity<?> reject(@PathVariable Long returnId, @RequestBody Map<String, String> body) {
        ReturnRequest rr = returnService.rejectReturn(returnId, body.getOrDefault("reason", ""));
        return ResponseEntity.ok(rr);
    }

    @PostMapping("/{returnId}/pickup")
    public ResponseEntity<?> schedulePickup(@PathVariable Long returnId, @RequestBody Map<String, String> body) {
        ReversePickup rp = returnService.schedulePickup(returnId, body.getOrDefault("courierName", "Shiprocket"), body.getOrDefault("awb", "AUTO-AWB"));
        return ResponseEntity.ok(rp);
    }

    @PostMapping("/{returnId}/refund")
    public ResponseEntity<?> completeRefund(@PathVariable Long returnId, @RequestBody Map<String, Object> body) {
        try {
            Double amount = Double.valueOf(String.valueOf(body.getOrDefault("amount", 0)));
            String paymentMode = String.valueOf(body.getOrDefault("paymentMode", "upi"));
            String txnId = String.valueOf(body.getOrDefault("transactionId", ""));
            String upiId = String.valueOf(body.getOrDefault("upiId", "")); // Customer's UPI ID
            Refund rf = returnService.completeRefund(returnId, amount, paymentMode, txnId, upiId);
            return ResponseEntity.ok(rf);
        } catch (Exception e) {
            logger.error("Refund completion failed", e);
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Process refund by refund ID (for admin to process existing refunds)
     */
    @PostMapping("/admin/refunds/{refundId}/process")
    public ResponseEntity<?> processRefund(@PathVariable Long refundId, @RequestBody Map<String, Object> body) {
        try {
            String paymentMode = String.valueOf(body.getOrDefault("paymentMode", "upi"));
            String txnId = String.valueOf(body.getOrDefault("transactionId", ""));
            String upiId = String.valueOf(body.getOrDefault("upiId", ""));
            
            Refund processed = returnService.processRefundById(refundId, paymentMode, txnId, upiId);
            return ResponseEntity.ok(Map.of(
                "message", "Refund processed successfully",
                "refund", processed
            ));
        } catch (Exception e) {
            logger.error("Failed to process refund", e);
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
