-- Add size column to product_variants table
ALTER TABLE product_variants 
ADD COLUMN size VARCHAR(50) DEFAULT '' AFTER color;

-- Update the size column to be NOT NULL after setting default
ALTER TABLE product_variants 
MODIFY COLUMN size VARCHAR(50) NOT NULL;

-- Add index on size for better query performance
CREATE INDEX idx_size ON product_variants(size);
