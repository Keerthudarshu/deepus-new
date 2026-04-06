-- Add refund tracking fields to orders table
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS refund_status VARCHAR(50),
ADD COLUMN IF NOT EXISTS refund_amount DECIMAL(10, 2);

-- Add UPI and payment tracking fields to refunds table
ALTER TABLE refunds 
ADD COLUMN IF NOT EXISTS upi_id VARCHAR(100),
ADD COLUMN IF NOT EXISTS original_payment_method VARCHAR(50);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_orders_refund_status ON orders(refund_status);

-- Update existing data: Set refund_status to NULL for all orders if not already set
UPDATE orders SET refund_status = NULL WHERE refund_status IS NULL;
