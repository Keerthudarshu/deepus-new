-- Remove image columns from product_variants now that images are stored at product level
-- Run this against your Deepus database (or the DB you use for this app)
-- Optional: uncomment and adjust the next line if you want to force the DB
-- USE Deepus;

ALTER TABLE product_variants
  DROP COLUMN IF EXISTS main_image,
  DROP COLUMN IF EXISTS sub_image1,
  DROP COLUMN IF EXISTS sub_image2,
  DROP COLUMN IF EXISTS sub_image3;

-- Sanity check
-- DESCRIBE product_variants;
