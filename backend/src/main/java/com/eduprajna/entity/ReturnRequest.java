package com.eduprajna.entity;

import java.time.OffsetDateTime;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "returns")
public class ReturnRequest {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "order_id", nullable = false)
    @JsonIgnoreProperties({"items", "shippingSnapshot"})
    private Order order;

    @Column(name = "product_id")
    private Long productId; // optional: if item-level returns

    @Column(nullable = false)
    private String reason;

    @Column(length = 1024)
    private String notes;

    @Column(nullable = false)
    private String status = "REQUESTED"; // REQUESTED, RETURN_APPROVED, RETURN_REJECTED, PICKUP_SCHEDULED, PICKED_UP, IN_TRANSIT_TO_WAREHOUSE, REFUND_COMPLETED

    @Column(name = "attachments_json", length = 4000)
    private String attachmentsJson; // store image/video URLs or base64 metadata

    @Column(nullable = false)
    private OffsetDateTime requestedAt = OffsetDateTime.now();

    @Column
    private OffsetDateTime approvedAt;

    // Pickup snapshot
    @Column(name = "pickup_name")
    private String pickupName;

    @Column(name = "pickup_phone")
    private String pickupPhone;

    @Column(name = "pickup_street")
    private String pickupStreet;

    @Column(name = "pickup_city")
    private String pickupCity;

    @Column(name = "pickup_state")
    private String pickupState;

    @Column(name = "pickup_pincode")
    private String pickupPincode;

    // Getters/Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Order getOrder() { return order; }
    public void setOrder(Order order) { this.order = order; }
    public Long getProductId() { return productId; }
    public void setProductId(Long productId) { this.productId = productId; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getAttachmentsJson() { return attachmentsJson; }
    public void setAttachmentsJson(String attachmentsJson) { this.attachmentsJson = attachmentsJson; }
    public OffsetDateTime getRequestedAt() { return requestedAt; }
    public void setRequestedAt(OffsetDateTime requestedAt) { this.requestedAt = requestedAt; }
    public OffsetDateTime getApprovedAt() { return approvedAt; }
    public void setApprovedAt(OffsetDateTime approvedAt) { this.approvedAt = approvedAt; }
    public String getPickupName() { return pickupName; }
    public void setPickupName(String pickupName) { this.pickupName = pickupName; }
    public String getPickupPhone() { return pickupPhone; }
    public void setPickupPhone(String pickupPhone) { this.pickupPhone = pickupPhone; }
    public String getPickupStreet() { return pickupStreet; }
    public void setPickupStreet(String pickupStreet) { this.pickupStreet = pickupStreet; }
    public String getPickupCity() { return pickupCity; }
    public void setPickupCity(String pickupCity) { this.pickupCity = pickupCity; }
    public String getPickupState() { return pickupState; }
    public void setPickupState(String pickupState) { this.pickupState = pickupState; }
    public String getPickupPincode() { return pickupPincode; }
    public void setPickupPincode(String pickupPincode) { this.pickupPincode = pickupPincode; }
}
