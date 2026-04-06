# Refund Processing System - Implementation Guide

## Overview

Implemented a complete refund processing system that tracks refund status across the entire platform and allows admins to process refunds back to customers' original payment methods (UPI).

## Key Features

### 1. **Refund Processing with UPI Support**
- Admin can process refunds directly to customer's UPI ID
- System tracks original payment method
- Validates refund amount and UPI ID before processing
- Stores transaction ID for record-keeping

### 2. **Order Status Updates**
When refund is completed:
- Order status changes to "refunded"
- Refund amount is recorded on the order
- Refund status tracked separately (PENDING, PROCESSING, COMPLETED, FAILED)
- Updates are reflected in both admin panel and customer views

### 3. **Customer Visibility**
Customers can see:
- Refund status in Order History
- Refund amount displayed
- "Refunded" badge instead of "Delivered"
- Clear message: "Refund of ₹X has been processed"

## Database Changes

### New Fields Added

**`orders` table:**
```sql
refund_status VARCHAR(50)     -- PENDING, PROCESSING, COMPLETED, FAILED
refund_amount DECIMAL(10, 2)  -- Amount refunded to customer
```

**`refunds` table:**
```sql
upi_id VARCHAR(100)                    -- Customer's UPI ID for refund
original_payment_method VARCHAR(50)    -- Track original payment method
```

### Migration Script
Run: `backend/add_refund_tracking_fields.sql`

## Refund Workflow

### Complete Flow
```
1. Customer receives order & pays
   ↓
2. Customer initiates return request
   ↓
3. Admin approves return (creates replacement order)
   ↓
4. Admin schedules reverse pickup
   ↓
5. Item picked up from customer
   ↓
6. Item received at warehouse
   ↓
7. Admin processes refund:
   - Enters refund amount
   - Selects payment mode (UPI)
   - Enters customer's UPI ID
   - Enters transaction ID (optional)
   - Clicks "Complete Refund"
   ↓
8. System updates:
   - Return status → REFUND_COMPLETED
   - Order status → "refunded"
   - Order refund_status → "COMPLETED"
   - Order refund_amount → ₹X
   - Saves refund record with UPI details
   ↓
9. Customer sees:
   - Order History: "Refunded" badge
   - Message: "Refund of ₹X has been processed"
   - Order Tracking: Status shows "Refunded"
```

## Admin Panel Usage

### Processing a Refund

1. **Navigate to Returns & Refunds**
   - Go to Admin Panel → Returns & Refunds
   - Find return with status "PICKUP_SCHEDULED", "PICKED_UP", or "IN_TRANSIT_TO_WAREHOUSE"

2. **Click "Complete Refund"**
   - Modal opens with refund form

3. **Fill Refund Details:**
   - **Refund Amount*** (required): Enter amount to refund (e.g., ₹200.00)
   - **Payment Mode**: Select "UPI" (or other method)
   - **Customer UPI ID*** (required): Enter customer's UPI ID (e.g., customer@upi)
   - **Transaction ID** (optional): Enter payment gateway transaction ID

4. **Review Order Details:**
   - Modal shows original payment method
   - Shows original order total for reference

5. **Submit Refund:**
   - Click "Complete Refund" button
   - System validates:
     - Amount > 0
     - UPI ID is not empty
   - Success message: "Refund completed successfully! Amount refunded to customer UPI ID: customer@upi"

### What Happens After Refund

**In Admin Panel:**
- Return status changes to "REFUND_COMPLETED"
- Return card shows purple badge
- Order in Orders section shows status "refunded"

**In Customer View:**
- Order History shows "Refunded" badge (purple)
- Shows message: "Refund of ₹X has been processed"
- Order Tracking page shows "Refunded" status
- Customer can see refund completed

## API Endpoints

### Complete Refund (Updated)

**Endpoint:** `POST /api/returns/{returnId}/refund`

**Request Body:**
```json
{
  "amount": 200.00,
  "paymentMode": "upi",
  "upiId": "customer@upi",
  "transactionId": "TXN123456789"
}
```

**Response:**
```json
{
  "id": 1,
  "returnRequest": {...},
  "amount": 200.00,
  "paymentMode": "upi",
  "upiId": "customer@upi",
  "originalPaymentMethod": "upi",
  "refundStatus": "COMPLETED",
  "transactionId": "TXN123456789",
  "completedAt": "2025-12-19T18:30:00+05:30"
}
```

## UI Updates

### Admin Panel - Refund Modal

**Before:**
- Only asked for amount, payment mode, transaction ID

**After:**
- Shows original payment method from order
- Shows original order total for reference
- **Required field:** Customer UPI ID
- Validates UPI ID is not empty
- Validates amount is > 0
- Shows success message with UPI ID confirmation

### Customer Order History

**Before:**
- Showed "Delivered" status even after refund

**After:**
- Shows "Refunded" badge (purple color)
- Shows "Refund of ₹200.00 has been processed"
- Clearly distinguishes refunded orders

### Customer Order Tracking

**Before:**
- Status remained "delivered"

**After:**
- Status shows "Refunded" (purple badge)
- Clear indication that refund has been processed

## Testing Guide

### Test Case 1: Complete Refund Flow

**Steps:**
1. Place test order (Order #100) and pay via UPI
2. Mark as delivered
3. Customer submits return request
4. Admin approves return (creates replacement Order #101)
5. Admin schedules pickup
6. Admin completes refund:
   - Amount: ₹200.00
   - Payment Mode: UPI
   - UPI ID: testuser@paytm
   - Transaction ID: REFUND12345

**Expected Results:**
- Return status → REFUND_COMPLETED
- Order #100 status → "refunded"
- Order #100 refund_status → "COMPLETED"
- Order #100 refund_amount → 200.00
- Refund record created with UPI ID

**Verify in Database:**
```sql
SELECT id, status, refund_status, refund_amount 
FROM orders 
WHERE id = 100;
-- Should show: status='refunded', refund_status='COMPLETED', refund_amount=200.00

SELECT id, amount, upi_id, original_payment_method, refund_status
FROM refunds
WHERE return_id = (SELECT id FROM return_requests WHERE order_id = 100);
-- Should show: upi_id='testuser@paytm', original_payment_method='upi', refund_status='COMPLETED'
```

**Verify in UI:**
- **Admin Panel Orders:** Order #100 shows status "refunded"
- **Admin Panel Returns:** Return shows "REFUND_COMPLETED" badge
- **Customer Order History:** Shows "Refunded" badge with "Refund of ₹200.00 has been processed"
- **Customer Order Tracking:** Shows "Refunded" status

### Test Case 2: Validation - Missing UPI ID

**Steps:**
1. Try to complete refund without entering UPI ID
2. Click "Complete Refund"

**Expected Result:**
- Alert: "Please enter customer UPI ID for refund"
- Refund not processed

### Test Case 3: Validation - Invalid Amount

**Steps:**
1. Enter amount as 0 or negative
2. Enter valid UPI ID
3. Click "Complete Refund"

**Expected Result:**
- Alert: "Please enter a valid refund amount"
- Refund not processed

## Files Modified

### Backend
1. `backend/src/main/java/com/eduprajna/entity/Order.java` - Added `refundStatus`, `refundAmount`
2. `backend/src/main/java/com/eduprajna/entity/Refund.java` - Added `upiId`, `originalPaymentMethod`
3. `backend/src/main/java/com/eduprajna/dto/OrderDTO.java` - Exposed new fields
4. `backend/src/main/java/com/eduprajna/service/ReturnService.java` - Updated `completeRefund()` to update order status
5. `backend/src/main/java/com/eduprajna/Controller/ReturnsController.java` - Updated refund endpoint to accept UPI ID
6. `backend/add_refund_tracking_fields.sql` - Database migration

### Frontend
1. `frontend/src/pages/admin-panel/components/ReturnManagement.jsx` - Added UPI ID field, validation, order info display
2. `frontend/src/services/returnsApi.js` - Updated `completeRefund()` to pass UPI ID
3. `frontend/src/pages/user-account-dashboard/components/OrderHistory.jsx` - Display refund status and amount
4. `frontend/src/pages/order-tracking/index.jsx` - Show "Refunded" status

## Database Migration

**Run the migration:**
```bash
mysql -u your_user -p your_database < backend/add_refund_tracking_fields.sql
```

**Or in MySQL Workbench:**
```sql
SOURCE /path/to/backend/add_refund_tracking_fields.sql;
```

## Status Reference

### Return Request Statuses
- REQUESTED - Customer submitted return
- RETURN_APPROVED - Admin approved return
- RETURN_REJECTED - Admin rejected return
- PICKUP_SCHEDULED - Reverse pickup scheduled
- PICKED_UP - Item picked up from customer
- IN_TRANSIT_TO_WAREHOUSE - Item in transit
- **REFUND_COMPLETED** - Refund processed to customer

### Order Statuses
- pending - Order placed, payment pending
- processing - Order being prepared
- shipped - Order dispatched
- delivered - Order delivered to customer
- cancelled - Order cancelled
- **refunded** - Order refunded to customer

### Refund Statuses (order.refundStatus)
- PENDING - Refund initiated
- PROCESSING - Refund in progress
- **COMPLETED** - Refund processed successfully
- FAILED - Refund failed

## Payment Modes Supported

- **UPI** - Unified Payments Interface (Primary)
- Wallet - Digital wallets (Paytm, PhonePe, etc.)
- Card - Credit/Debit card refund
- Bank - Direct bank transfer

## Security Considerations

1. **UPI ID Validation**: Currently validates non-empty. Consider adding format validation (e.g., user@bank)
2. **Amount Validation**: Validates > 0. Consider max limit checks against original order amount
3. **Transaction Audit**: All refunds are logged with timestamps and transaction IDs
4. **Access Control**: Only admin users can process refunds (existing auth middleware)

## Future Enhancements

1. **Automated Refund**: Integrate with payment gateway APIs for automatic refund processing
2. **Email Notifications**: Send refund confirmation emails to customers
3. **SMS Alerts**: Notify customers via SMS when refund is processed
4. **Refund Analytics**: Dashboard showing total refunds, average refund time, etc.
5. **Partial Refunds**: Allow refunding partial amounts
6. **Multi-Currency**: Support international currencies
7. **UPI Format Validation**: Regex validation for UPI ID format

## Troubleshooting

### Issue: Refund completed but order status not updated

**Solution:**
Check database:
```sql
SELECT id, status, refund_status, refund_amount FROM orders WHERE id = <order_id>;
```
If `refund_status = 'COMPLETED'` but `status != 'refunded'`, manually update:
```sql
UPDATE orders SET status = 'refunded' WHERE id = <order_id>;
```

### Issue: Refund shows in admin panel but not in customer view

**Solution:**
1. Clear browser cache
2. Verify order DTO includes refund fields:
```sql
SELECT id, status, refund_status, refund_amount FROM orders WHERE user_id = <customer_user_id>;
```
3. Check frontend is fetching latest order data

### Issue: UPI ID field not showing in refund modal

**Solution:**
1. Clear browser cache
2. Check ReturnManagement component has latest code
3. Verify modal is showing `modalAction === 'refund'`

## Deployment Checklist

- [ ] Run database migration: `add_refund_tracking_fields.sql`
- [ ] Rebuild backend: `./mvnw clean install`
- [ ] Restart backend service
- [ ] Clear frontend build cache: `npm run build`
- [ ] Test refund flow end-to-end
- [ ] Verify refund status shows in customer order history
- [ ] Verify refund status shows in admin panel
- [ ] Test validation (missing UPI ID, invalid amount)
- [ ] Verify database records are created correctly

## Support

For questions or issues with the refund system:
1. Check this documentation
2. Review [RETURN_APPROVAL_WORKFLOW.md](RETURN_APPROVAL_WORKFLOW.md) for return flow
3. Check database migration was successful
4. Verify backend logs for errors
