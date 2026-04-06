-- Add return tracking fields to users table
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS return_count INT NOT NULL DEFAULT 0;

-- Add return rejection and replacement tracking to orders table
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS return_rejected BOOLEAN NOT NULL DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS replacement_order_id BIGINT;

-- Add index for faster lookups
CREATE INDEX IF NOT EXISTS idx_orders_replacement ON orders(replacement_order_id);
CREATE INDEX IF NOT EXISTS idx_orders_return_rejected ON orders(return_rejected);

-- Update existing data: Set return_count to 0 for all users if not already set
UPDATE users SET return_count = 0 WHERE return_count IS NULL;

-- Update existing data: Set return_rejected to false for all orders if not already set
UPDATE orders SET return_rejected = FALSE WHERE return_rejected IS NULL;
