# Return & Refund - Quick Start Guide

## What's New?

### 1. Automatic Replacement Orders ✅
When you **approve** a return in the admin panel:
- A new order is automatically created with the same items
- Status: "processing" (ready for fulfillment)
- Payment: "replacement" (no charge to customer)
- Shipping: FREE
- Customer sees it in their Order History

### 2. Return Limit (2 Returns Max) ⚠️
- Each customer can successfully return items **only 2 times**
- After 2 approved returns, they cannot return any more items
- System shows error: "Return limit exceeded"

### 3. Return Rejection Blocking 🚫
When you **reject** a return:
- That specific order is permanently blocked from future returns
- "Return & Refund" button disappears for that order
- Customer sees: "Return request rejected"

## Setup Instructions

### Step 1: Run Database Migration
```bash
# Open MySQL and run:
mysql -u root -p deepus_db < backend/add_return_tracking_fields.sql

# Or in MySQL Workbench:
SOURCE E:/eduprajna website/Deepus/backend/add_return_tracking_fields.sql;
```

This adds:
- `users.return_count` (tracks approved returns)
- `orders.return_rejected` (blocks rejected orders)
- `orders.replacement_order_id` (links to replacement)

### Step 2: Rebuild Backend
```bash
cd "E:\eduprajna website\Deepus\backend"
./mvnw clean install -DskipTests
```

### Step 3: Restart Backend
```bash
./mvnw spring-boot:run
```

### Step 4: Test the Features
See "Testing Guide" below

## Admin Panel Usage

### Approving a Return (Creates Replacement Order)

1. Go to **Admin Panel → Returns & Refunds**
2. Find a return with status "REQUESTED"
3. Click **"Approve"** button
4. System automatically:
   - Creates replacement order
   - Sends it to processing
   - Updates return status to "RETURN_APPROVED"
5. Check **Orders** section → you'll see new order with status "processing"

**What the customer sees:**
- Original order still visible in Order History
- **New** replacement order appears with status "Processing"
- Both orders show full details

### Rejecting a Return (Blocks Future Returns)

1. Go to **Admin Panel → Returns & Refunds**
2. Find a return with status "REQUESTED"
3. Click **"Reject"** button
4. Enter rejection reason (e.g., "Product condition not acceptable")
5. Click **"Confirm Reject"**
6. System marks order as `returnRejected = true`

**What the customer sees:**
- "Return request rejected" message in Order History
- "Return & Refund" button is hidden for that order
- Cannot access return page for that order

## Testing Guide

### Test Case 1: First Replacement Order

**Steps:**
1. Create a test order (Order #100)
2. Mark as "delivered" in admin panel
3. Go to customer view → Order Tracking
4. Click "Request Return & Refund"
5. Fill form and submit
6. Go to Admin Panel → Returns & Refunds
7. Click "Approve" on the return request

**Expected Results:**
- New order created (Order #101)
- Order #101 status = "processing"
- Order #101 payment method = "replacement"
- Order #100 has `replacementOrderId = 101`
- Customer sees both orders in Order History

**Verify in Database:**
```sql
SELECT id, user_id, status, payment_method, replacement_order_id 
FROM orders 
WHERE id IN (100, 101);

SELECT return_count FROM users WHERE id = <customer_user_id>;
-- Should show: return_count = 1
```

### Test Case 2: Second Replacement Order

Repeat Test Case 1 with a different order.

**Expected Results:**
- Another replacement order created
- Customer's `return_count = 2`

### Test Case 3: Third Return Blocked (Limit Exceeded)

**Steps:**
1. Try to approve a 3rd return request for the same customer

**Expected Results:**
- Error message: "Return limit exceeded. Maximum 2 returns allowed per customer."
- No replacement order created
- Return status remains "REQUESTED"
- Customer's `return_count` stays at 2

### Test Case 4: Return Rejection

**Steps:**
1. Create new test order (Order #200)
2. Mark as delivered
3. Submit return request
4. Admin rejects with reason

**Expected Results:**
- Order #200 has `return_rejected = true`
- Return status = "RETURN_REJECTED"
- "Return & Refund" button hidden in customer's Order History
- Customer cannot access `/order-return/200`

**Verify in UI:**
- Order History shows: "Return request rejected"
- Order Tracking page shows: "Return requests for this order have been rejected"
- Return Request page shows: "Return Request Not Allowed" alert

## Customer Experience

### Before Return Window Closes (Within 24 Hours)

**Order Tracking Page:**
- Shows "Return available for 24 hours after delivery (≈Xh left)"
- "Request Return & Refund" button is **enabled**

**Order History:**
- "↩ Return & Refund" link is **visible**

### After Return Rejected

**Order Tracking Page:**
- Shows "Return requests for this order have been rejected and are no longer allowed"
- "Request Return & Refund" button is **disabled**

**Order History:**
- "↩ Return & Refund" link is **hidden**
- Shows "Return request rejected" in red

**Return Request Page:**
- Shows alert: "Return Request Not Allowed"
- Form is **hidden**
- Shows "Back to Order History" button

### When Viewing Replacement Order

Customer sees it as a normal order:
- Order ID: New unique ID
- Status: "Processing"
- Payment Method: "Replacement"
- Shipping: Free
- Items: Same as original order

## Database Schema

### users table
```sql
return_count INT NOT NULL DEFAULT 0  -- Tracks approved returns (max 2)
```

### orders table
```sql
return_rejected BOOLEAN NOT NULL DEFAULT FALSE  -- Blocks future returns if true
replacement_order_id BIGINT  -- Links to replacement order (nullable)
```

## API Endpoints (No Changes Needed)

Existing endpoints automatically handle new logic:

- `POST /api/returns/{id}/approve` - Now creates replacement order
- `POST /api/returns/{id}/reject` - Now marks order as return_rejected
- `GET /api/orders/user?email=...` - Now returns `returnRejected` and `replacementOrderId`

## Troubleshooting

### Issue: "Return limit exceeded" but user only has 1 return

**Solution:**
Check database:
```sql
SELECT email, return_count FROM users WHERE email = 'customer@example.com';
```
If count is wrong, manually adjust:
```sql
UPDATE users SET return_count = 1 WHERE email = 'customer@example.com';
```

### Issue: Replacement order not appearing

**Solution:**
Check:
1. Return was approved (not rejected)
2. User's `return_count < 2`
3. Check orders table:
```sql
SELECT * FROM orders WHERE payment_method = 'replacement' ORDER BY created_at DESC;
```

### Issue: "Return & Refund" button still showing after rejection

**Solution:**
Verify order is marked:
```sql
SELECT id, return_rejected FROM orders WHERE id = <order_id>;
```
If `return_rejected = 0`, update:
```sql
UPDATE orders SET return_rejected = TRUE WHERE id = <order_id>;
```
Then refresh browser cache.

## Summary

✅ **On Approval:**
- Creates replacement order
- Increments user return count
- Links original to replacement

✅ **On Rejection:**
- Marks order as return_rejected
- Hides return button permanently
- Shows rejection message to customer

✅ **Limit Enforcement:**
- Maximum 2 returns per user
- Blocks 3rd return attempt
- Clear error messaging

## Support

For issues or questions:
1. Check [RETURN_APPROVAL_WORKFLOW.md](RETURN_APPROVAL_WORKFLOW.md) for detailed documentation
2. Check database migration was successful
3. Verify backend compilation succeeded
4. Clear browser cache and retry
