-- Add image columns to product table
ALTER TABLE product 
ADD COLUMN main_image VARCHAR(500) AFTER fabric,
ADD COLUMN sub_image1 VARCHAR(500) AFTER main_image,
ADD COLUMN sub_image2 VARCHAR(500) AFTER sub_image1,
ADD COLUMN sub_image3 VARCHAR(500) AFTER sub_image2;

-- Create index on fabric column for better query performance
CREATE INDEX idx_fabric ON product(fabric(100));
