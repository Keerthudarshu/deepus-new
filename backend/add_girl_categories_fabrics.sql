-- Add Girl categories and fabrics to database
-- Migration Date: 2025-12-17
-- Description: Insert allowed categories and fabrics for Girl gender products

-- ============================================
-- CATEGORIES (Girl) - ID range: 13-32
-- ============================================
INSERT INTO category (id, name) VALUES
 (13, 'Co-ord Set'),
 (14, 'Dhoti Set'),
 (15, 'Dress'),
 (16, 'Dungaree'),
 (17, 'Ethnic Gown'),
 (18, 'Frock'),
 (19, 'Girls Jacket'),
 (20, 'Girls Kurta Set'),
 (21, 'Gown'),
 (22, 'Jumpsuit'),
 (23, 'Lehenga Choli'),
 (24, 'Palazzo Set'),
 (25, 'Patiala Set'),
 (26, 'Pattu Pavadai'),
 (27, 'Rompers'),
 (28, 'Saree'),
 (29, 'Sharara Set'),
 (30, 'Shorts Set'),
 (31, 'Skirt Set'),
 (32, 'Sweaters');

-- ============================================
-- SUBCATEGORIES - Already inserted (common to all)
-- ============================================
-- These are shared between Boy and Girl:
-- (1, 'Casual Wear')
-- (2, 'Ethnic Wear')
-- (3, 'Party Wear')
-- (4, 'Wedding Wear')
-- (5, 'Western Wear')
-- (6, 'Winter Wear')

-- ============================================
-- FABRICS (Girl) - ID range: 8-27
-- ============================================
INSERT INTO fabric (id, name) VALUES
 (8, 'Brocade'),
 (9, 'Chiffon'),
 (10, 'Crepe'),
 (11, 'Crochet'),
 (12, 'Wool'),
 (13, 'Fur'),
 (14, 'Jute'),
 (15, 'Lycra'),
 (16, 'Muslin'),
 (17, 'Net'),
 (18, 'Velvet'),
 (19, 'Organza'),
 (20, 'Polyester'),
 (21, 'Rayon'),
 (22, 'Satin'),
 (23, 'Scuba'),
 (24, 'Shimmer'),
 (25, 'Silk'),
 (26, 'Silk Blend'),
 (27, 'Tissue');

-- ============================================
-- VERIFICATION QUERIES
-- ============================================
-- Verify categories
SELECT COUNT(*) as total_categories FROM category;

-- Verify fabrics
SELECT COUNT(*) as total_fabrics FROM fabric;

-- Verify subcategories
SELECT COUNT(*) as total_subcategories FROM subcategory;
