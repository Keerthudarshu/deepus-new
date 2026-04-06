-- Add gender column to product table
-- Migration Date: 2025-12-17
-- Description: Add gender field to specify target audience (Boy/Girl) for each product

-- Step 1: Add gender column as nullable first
ALTER TABLE product ADD COLUMN gender VARCHAR(10);

-- Step 2: Set a default value for existing products (you may want to update this based on your data)
-- Option 1: Set all existing products to 'GIRL' (for saree context)
UPDATE product SET gender = 'GIRL' WHERE gender IS NULL;

-- Option 2: Or update based on category if needed
-- UPDATE product SET gender = 'GIRL' WHERE category IN ('Saree', 'Women') AND gender IS NULL;
-- UPDATE product SET gender = 'BOY' WHERE category IN ('Boys', 'Kids') AND gender IS NULL;

-- Step 3: Make the column NOT NULL after setting default values
ALTER TABLE product MODIFY COLUMN gender VARCHAR(10) NOT NULL;

-- Step 4: Add check constraint to ensure only valid values
ALTER TABLE product ADD CONSTRAINT check_gender CHECK (gender IN ('BOY', 'GIRL'));

-- Verify the migration
SELECT COUNT(*) as total_products, gender, COUNT(*) as count_by_gender 
FROM product 
GROUP BY gender;
