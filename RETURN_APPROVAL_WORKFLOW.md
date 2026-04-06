# Return & Refund - Approval Workflow Implementation

## Summary

Implemented a comprehensive return approval system with the following features:

### 1. **Automatic Replacement Order Creation on Approval**
When an admin approves a return request, the system automatically:
- Creates a new replacement order with identical items
- Sets status to "processing" for immediate fulfillment
- Copies all shipping details from original order
- Sets payment method as "replacement" (no payment required)
- Offers free shipping for replacement
- Links the original order to the replacement via `replacementOrderId`
- Increments user's return count

### 2. **Return Limit Enforcement (Maximum 2 Returns per User)**
- Users can only successfully return items twice
- After 2 approved returns, subsequent return requests are blocked
- Error message: "Return limit exceeded. Maximum 2 returns allowed per customer."

### 3. **Return Rejection Handling**
When an admin rejects a return request:
- Order is marked as `returnRejected = true` in database
- Customer can no longer submit return requests for that order
- "Return & Refund" button is hidden in Order History
- "Return & Refund" button is disabled in Order Tracking
- Clear messaging: "Return request rejected" shown to customer

## Database Changes

### New Fields Added

**`users` table:**
```sql
return_count INT NOT NULL DEFAULT 0
```
- Tracks total number of approved returns per user
- Used to enforce 2-return limit

**`orders` table:**
```sql
return_rejected BOOLEAN NOT NULL DEFAULT FALSE
replacement_order_id BIGINT
```
- `return_rejected`: Prevents future return attempts for rejected orders
- `replacement_order_id`: Links original order to its replacement

### Migration Script
Run: `backend/add_return_tracking_fields.sql`

## Backend Changes

### Updated Entities

**User.java:**
- Added `returnCount` field with getter/setter
- Added `incrementReturnCount()` utility method

**Order.java:**
- Added `returnRejected` field with getter/setter
- Added `replacementOrderId` field with getter/setter

**OrderDTO.java:**
- Exposed `returnRejected` and `replacementOrderId` in JSON responses

### Updated Service Logic

**ReturnService.approveReturn():**
```java
- Checks if user.returnCount >= 2 before approval
- Creates complete replacement order with all items
- Copies shipping snapshot
- Sets replacement order status to "processing"
- Links original order to replacement
- Increments user's returnCount
- Updates return request status to "RETURN_APPROVED"
```

**ReturnService.rejectReturn():**
```java
- Marks order.returnRejected = true
- Updates return request status to "RETURN_REJECTED"
- Stores rejection reason in notes
```

## Frontend Changes

### Order Tracking Page ([order-tracking/index.jsx](frontend/src/pages/order-tracking/index.jsx))

**Updated return eligibility check:**
```javascript
const canReturn = status === 'delivered' && 
  !order?.returnRejected && 
  (deliveredMs ? (Date.now() - deliveredMs) <= 24 * 60 * 60 * 1000 : true);
```

**Updated messaging:**
- Shows "Return requests rejected" when `order.returnRejected === true`
- Hides return window message for rejected orders
- Button disabled when return is not allowed

### Order History ([OrderHistory.jsx](frontend/src/pages/user-account-dashboard/components/OrderHistory.jsx))

**Conditional return button:**
```jsx
{order?.status?.toLowerCase() === 'delivered' && !order?.returnRejected && (
  <Button>↩ Return & Refund</Button>
)}
{order?.returnRejected && (
  <p>Return request rejected</p>
)}
```

### Return Request Page ([return-request/index.jsx](frontend/src/pages/return-request/index.jsx))

**Updated eligibility check:**
```javascript
const canReturn = status === 'delivered' && 
  !order?.returnRejected && 
  (deliveredMs ? (Date.now() - deliveredMs) <= 24 * 60 * 60 * 1000 : true);
```

**Conditional form display:**
- Shows rejection message when `order.returnRejected === true`
- Hides form completely for rejected orders
- Shows "Back to Order History" button instead

## Workflow Diagrams

### Approval Flow (Replacement Order Creation)
```
Customer submits return request
         ↓
Admin approves in Admin Panel
         ↓
System checks user.returnCount < 2
         ↓
Create replacement order:
  - Copy all items from original
  - Set status = "processing"
  - Copy shipping address
  - Set paymentMethod = "replacement"
  - Set shippingFee = 0
  - Link to original via replacementOrderId
         ↓
Increment user.returnCount
         ↓
Update return status to "RETURN_APPROVED"
         ↓
Customer sees replacement order in Order History
         ↓
Fulfillment team processes replacement
```

### Rejection Flow (Blocking Future Returns)
```
Customer submits return request
         ↓
Admin rejects in Admin Panel
         ↓
System marks order.returnRejected = true
         ↓
Update return status to "RETURN_REJECTED"
         ↓
"Return & Refund" button hidden for this order
         ↓
Customer cannot submit new returns for this order
```

### Return Limit Enforcement
```
User has 0 approved returns
         ↓
1st return approved → user.returnCount = 1 ✓
         ↓
2nd return approved → user.returnCount = 2 ✓
         ↓
3rd return attempt → Blocked with error message ✗
"Return limit exceeded. Maximum 2 returns allowed per customer."
```

## Testing Scenarios

### Test 1: First Return Approval (Creates Replacement)
1. Place order (Order #100)
2. Mark as delivered
3. Submit return request
4. Admin approves return
5. **Expected:** New order created (Order #101) with status "processing"
6. **Verify:** Order #100 has `replacementOrderId = 101`
7. **Verify:** User's `returnCount = 1`

### Test 2: Second Return Approval (Creates Replacement)
1. Repeat Test 1 with different order
2. **Expected:** Second replacement order created
3. **Verify:** User's `returnCount = 2`

### Test 3: Third Return Attempt (Blocked)
1. Try to approve 3rd return request
2. **Expected:** Error: "Return limit exceeded. Maximum 2 returns allowed per customer."
3. **Verify:** No replacement order created
4. **Verify:** User's `returnCount` remains at 2

### Test 4: Return Rejection (Blocks Future Returns)
1. Place order (Order #200)
2. Mark as delivered
3. Submit return request
4. Admin rejects with reason "Product condition not acceptable"
5. **Expected:** Order #200 marked as `returnRejected = true`
6. **Verify:** "Return & Refund" button hidden in Order History
7. **Verify:** Cannot access `/order-return/200` (shows rejection message)

### Test 5: Replacement Order Display
1. After approval, check Order History
2. **Expected:** See 2 orders:
   - Original order (Order #100)
   - Replacement order (Order #101) with status "processing"
3. **Verify:** Both orders display correctly with all items

## UI Messages

### Order Tracking Page
- **Return allowed:** "Return available for 24 hours after delivery (≈X hours left)."
- **Return window closed:** "Return window closed (available only within 24 hours after delivery)."
- **Return rejected:** "Return requests for this order have been rejected and are no longer allowed."

### Order History Page
- **Return rejected:** "Return request rejected" (in red text)

### Return Request Page
- **Return rejected:** Shows alert box:
  ```
  ✗ Return Request Not Allowed
  Previous return requests for this order have been rejected. 
  You cannot submit new return requests for this order.
  ```

## Admin Panel Notes

When approving a return:
- System automatically handles replacement order creation
- No manual intervention needed
- Admin sees success message: "Return approved successfully"
- Replacement order appears in Orders list with status "processing"

When rejecting a return:
- Provide clear rejection reason (stored in return notes)
- Customer sees this order as permanently ineligible for returns
- Rejection is final and cannot be reversed

## Database Migration

**Run the migration:**
```bash
mysql -u your_user -p your_database < backend/add_return_tracking_fields.sql
```

**Or in MySQL Workbench:**
```sql
SOURCE /path/to/backend/add_return_tracking_fields.sql;
```

## Files Modified

### Backend
1. `backend/src/main/java/com/eduprajna/entity/User.java` - Added `returnCount`
2. `backend/src/main/java/com/eduprajna/entity/Order.java` - Added `returnRejected`, `replacementOrderId`
3. `backend/src/main/java/com/eduprajna/dto/OrderDTO.java` - Exposed new fields
4. `backend/src/main/java/com/eduprajna/service/ReturnService.java` - Replacement order logic
5. `backend/add_return_tracking_fields.sql` - Database migration

### Frontend
1. `frontend/src/pages/order-tracking/index.jsx` - Updated return eligibility check
2. `frontend/src/pages/user-account-dashboard/components/OrderHistory.jsx` - Conditional button display
3. `frontend/src/pages/return-request/index.jsx` - Rejection message and conditional form

## Deployment Checklist

- [ ] Run database migration: `add_return_tracking_fields.sql`
- [ ] Rebuild backend: `./mvnw clean install`
- [ ] Restart backend service
- [ ] Clear frontend cache if needed
- [ ] Test return approval (verify replacement order created)
- [ ] Test return rejection (verify button hidden)
- [ ] Test 2-return limit enforcement
- [ ] Verify all order statuses display correctly
- [ ] Check admin panel shows replacement orders

## Future Enhancements (Optional)

1. **Email notifications:**
   - Send email when replacement order is created
   - Notify customer of return rejection with reason

2. **Return tracking:**
   - Add "Replacement for Order #X" badge on replacement orders
   - Show original order link in replacement order details

3. **Analytics:**
   - Track return reasons
   - Monitor users approaching 2-return limit
   - Generate reports on return rejection rates

4. **Customer communication:**
   - Allow customers to appeal rejected returns
   - Add chat feature for return discussions
