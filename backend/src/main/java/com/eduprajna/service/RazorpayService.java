
package com.eduprajna.service;

import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Utils;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.util.HashMap;
import java.util.Map;

@Service
public class RazorpayService {
    private final String keySecret;
    private final RazorpayClient client;

    public RazorpayService(@Value("${razorpay.keyId:}") String keyId,
                          @Value("${razorpay.keySecret:}") String keySecret) {
        this.keySecret = keySecret;
        if (keyId == null || keyId.isEmpty() || keySecret == null || keySecret.isEmpty()) {
            this.client = null;
        } else {
            try {
                this.client = new RazorpayClient(keyId, keySecret);
            } catch (RazorpayException e) {
                throw new RuntimeException("Failed to initialize Razorpay client", e);
            }
        }
    }

    public Map<String, Object> createOrder(long amountPaise, String currency, String receipt) throws Exception {
        if (client == null) {
            throw new IllegalStateException("Razorpay client not configured");
        }
        JSONObject options = new JSONObject();
        options.put("amount", amountPaise);
        options.put("currency", currency);
        options.put("receipt", receipt);
        options.put("payment_capture", 1);
        Order order = client.orders.create(options);
        Map<String, Object> resp = new HashMap<>();
        resp.put("id", order.get("id"));
        resp.put("amount", order.get("amount"));
        resp.put("currency", order.get("currency"));
        resp.put("receipt", order.get("receipt"));
        return resp;
    }

    public boolean verifySignature(String razorpayPaymentId, String razorpayOrderId, String razorpaySignature) throws Exception {
        if (client == null) throw new IllegalStateException("Razorpay client not configured");
        JSONObject attrs = new JSONObject();
        attrs.put("razorpay_payment_id", razorpayPaymentId);
        attrs.put("razorpay_order_id", razorpayOrderId);
        attrs.put("razorpay_signature", razorpaySignature);
        Utils.verifyPaymentSignature(attrs, this.keySecret);
        return true;
    }

    /**
     * Fetch UPI ID for a Razorpay payment
     */
    public String fetchUpiIdForPayment(String razorpayPaymentId) throws Exception {
        if (client == null) throw new IllegalStateException("Razorpay client not configured");
        com.razorpay.Payment payment = client.payments.fetch(razorpayPaymentId);
        if (payment.has("vpa")) {
            return payment.get("vpa");
        }
        return null;
    }

    /**
     * Trigger a refund payout using Razorpay API
     * @param paymentId Razorpay payment ID
     * @param amountPaise Amount to refund in paise
     * @param notes Optional notes
     * @return refundId if successful, null otherwise
     */
    public String triggerRefund(String paymentId, long amountPaise, String notes) throws Exception {
        if (client == null) throw new IllegalStateException("Razorpay client not configured");
        JSONObject refundRequest = new JSONObject();
        refundRequest.put("amount", amountPaise);
        if (notes != null && !notes.isBlank()) {
            JSONObject notesObj = new JSONObject();
            notesObj.put("reason", notes);
            refundRequest.put("notes", notesObj);
        }
        com.razorpay.Refund refund = client.payments.refund(paymentId, refundRequest);
        if (refund != null && refund.has("id")) {
            return refund.get("id");
        }
        return null;
    }
}
