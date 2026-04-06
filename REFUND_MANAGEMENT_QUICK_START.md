# Refund Management Quick Start

## For Admins: How to Manage Refunds

### Accessing the Refunds Dashboard
1. Log in to Admin Panel
2. Click **"Refunds"** in the left sidebar (💰 icon)
3. You'll see all refunds in the system

### Understanding the Dashboard

#### Statistics Cards (Top)
- **Total Refunds**: All refunds created so far
- **Pending**: Refunds waiting to be processed
- **Processing**: Refunds being sent to customers
- **Completed**: Successfully delivered refunds

#### Refund Table
Displays all refunds with:
- **Order ID**: Link to the original order
- **Customer**: Name and email of the customer
- **Amount**: Refund amount in rupees (₹)
- **Payment Method**: How the customer originally paid (with icon)
- **Status**: Current status (color-coded)
- **Date**: When refund was created or completed
- **Actions**: View full details

### Filtering Refunds

Use filter buttons above the table:
- **All**: Show all refunds
- **Pending**: Refunds waiting to be processed
- **Processing**: Refunds in progress
- **Completed**: Successfully refunded
- **Failed**: Failed refund attempts

### Viewing Refund Details

1. Click **"View Details"** button on any refund row
2. A modal will open showing:
   - Order ID and refund status
   - Refund amount and payment method
   - Customer name, email, and phone
   - UPI ID (where refund was sent)
   - Transaction ID (if applicable)
   - Created and completed dates

### Common Refund Scenarios

#### Scenario 1: Customer Cancels Online Order
**What happens:**
- Customer paid online and now wants to cancel
- Refund record is created automatically
- Status: PENDING

**Your action:**
1. Go to Refunds section
2. Filter by "Pending"
3. View customer details
4. Verify payment method
5. Process refund through payment gateway
6. Update status to COMPLETED

#### Scenario 2: Return Approved & Ready for Refund
**What happens:**
- Customer returned product
- Admin approved return
- Admin scheduled pickup
- Product received at warehouse
- ReturnRequest status → "Refund Completed"

**Your action:**
1. Go to Returns section
2. Select return ready for refund
3. Click "Complete Refund"
4. Enter:
   - Refund amount
   - Payment mode (UPI/Card/NetBanking)
   - Customer's UPI ID (for refund)
   - Transaction ID (if known)
5. Click "Process Refund"
6. Refund automatically shows in Refunds section with PROCESSING status
7. Update status to COMPLETED once money is sent

#### Scenario 3: Check Refund History
**What happens:**
- Admin needs to see all refunds for reconciliation
- Or verify that a specific customer got their refund

**Your action:**
1. Go to Refunds section
2. All refunds are already loaded
3. Use filters to narrow down
4. Click "View Details" to see full information
5. Cross-check with bank/payment gateway confirmation

### Understanding Status Badges

| Status | Color | Meaning | Action Needed |
|--------|-------|---------|---------------|
| **PENDING** | 🟡 Yellow | Refund created, not yet processed | Process refund |
| **PROCESSING** | 🔵 Blue | Refund sent to payment gateway/bank | Wait & monitor |
| **COMPLETED** | 🟢 Green | Money received by customer | No action, closed |
| **FAILED** | 🔴 Red | Refund transaction failed | Investigate & retry |

### Payment Method Icons

- 📱 **UPI**: Refund sent to UPI ID
- 💳 **Card**: Refund credited to credit/debit card
- 🏦 **NetBanking**: Refund via bank transfer
- 👛 **Wallet**: Refund to digital wallet
- 💰 **Other**: Unknown or other method

### Best Practices

1. **Always verify customer UPI ID** before marking as completed
2. **Take screenshot** of payment gateway confirmation
3. **Update status immediately** when refund is processed
4. **Check bank transaction** before marking COMPLETED
5. **Keep transaction ID** for audit trail
6. **Communicate with customer** when refund is processed

### Troubleshooting

**Q: Refund not showing for a cancelled order?**
- A: Manual refunds need to be created first. Go to Returns section and check if it's a return or cancel scenario.

**Q: Customer says they didn't receive refund but it shows COMPLETED?**
- A: Check UPI ID was correct. Contact payment gateway. Check if customer gave correct account details.

**Q: Need to mark a failed refund for retry?**
- A: Contact customer, get correct UPI ID, update transaction details, and reprocess.

**Q: How to find refunds for a specific customer?**
- A: Use the table's search feature (if available) or check via Returns section if linked to return.

### Key Information to Collect

Before processing a refund, ensure you have:
- ✅ Order ID
- ✅ Customer name
- ✅ Refund amount
- ✅ Original payment method
- ✅ Customer's UPI ID (for UPI refunds)
- ✅ Payment gateway confirmation reference
- ✅ Date and time of refund initiation

### SLA & Timeline

| Stage | Time | Notes |
|-------|------|-------|
| Order Cancelled | Immediate | Refund request created |
| Admin Review | 1-2 hours | Check customer & order details |
| Refund Initiated | 2-4 hours | Send to payment gateway |
| Bank Processing | 1-2 working days | UPI: Few minutes to 2 hours |
| Customer Receives | By next day | Depends on payment gateway |

### Related Sections

- **Returns**: Manage return requests, approvals, and pickup schedules
- **Orders**: View order details and customer information
- **Users**: Customer profile and payment history

### Contact & Escalation

For refund issues:
1. Check Refund Management section first
2. Verify transaction ID with payment gateway
3. Contact customer with expected timeline
4. Update status regularly
5. Document any issues for escalation

---

**Last Updated:** 2025-12-19
**Version:** 1.0
