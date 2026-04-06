-- Sample Girl products INSERT using allowed values
-- Date: 2025-12-17
-- Note: Adjust column names as needed to match your product table schema

INSERT INTO product
    (name, description, category, subcategory, fabric, gender, in_stock, is_active)
VALUES
    -- Co-ord Set examples
    ('Co-ord Set – Pink Floral', 'Girl co-ord set in soft chiffon.', 'Co-ord Set', 'Casual Wear', 'Chiffon', 'GIRL', TRUE, TRUE),
    ('Co-ord Set – Party Blue', 'Girl co-ord set for parties.', 'Co-ord Set', 'Party Wear', 'Satin', 'GIRL', TRUE, TRUE),
    
    -- Dress examples
    ('Dress – Summer Yellow', 'Girl casual dress in cotton.', 'Dress', 'Casual Wear', 'Polyester', 'GIRL', TRUE, TRUE),
    ('Dress – Party Princess', 'Girl party dress with shimmer.', 'Dress', 'Party Wear', 'Shimmer', 'GIRL', TRUE, TRUE),
    
    -- Lehenga Choli examples
    ('Lehenga Choli – Wedding Red', 'Girl wedding lehenga in silk.', 'Lehenga Choli', 'Wedding Wear', 'Silk', 'GIRL', TRUE, TRUE),
    ('Lehenga Choli – Ethnic Gold', 'Girl ethnic lehenga with brocade.', 'Lehenga Choli', 'Ethnic Wear', 'Brocade', 'GIRL', TRUE, TRUE),
    
    -- Frock examples
    ('Frock – Casual Denim', 'Girl denim frock for everyday.', 'Frock', 'Casual Wear', 'Net', 'GIRL', TRUE, TRUE),
    ('Frock – Party Velvet', 'Girl velvet frock for parties.', 'Frock', 'Party Wear', 'Velvet', 'GIRL', TRUE, TRUE),
    
    -- Saree examples
    ('Saree – Wedding Silk', 'Girl traditional silk saree.', 'Saree', 'Wedding Wear', 'Silk', 'GIRL', TRUE, TRUE),
    ('Saree – Ethnic Organza', 'Girl organza saree for festivals.', 'Saree', 'Ethnic Wear', 'Organza', 'GIRL', TRUE, TRUE),
    
    -- Gown examples
    ('Gown – Princess Ball', 'Girl party gown in satin.', 'Gown', 'Party Wear', 'Satin', 'GIRL', TRUE, TRUE),
    ('Gown – Ethnic Royal', 'Girl ethnic gown in silk blend.', 'Gown', 'Ethnic Wear', 'Silk Blend', 'GIRL', TRUE, TRUE),
    
    -- Girls Kurta Set
    ('Girls Kurta Set – Festive', 'Girl kurta set for festivals.', 'Girls Kurta Set', 'Ethnic Wear', 'Crepe', 'GIRL', TRUE, TRUE),
    ('Girls Kurta Set – Casual', 'Girl casual kurta set.', 'Girls Kurta Set', 'Casual Wear', 'Rayon', 'GIRL', TRUE, TRUE),
    
    -- Palazzo Set
    ('Palazzo Set – Summer Breezy', 'Girl palazzo set in muslin.', 'Palazzo Set', 'Casual Wear', 'Muslin', 'GIRL', TRUE, TRUE),
    ('Palazzo Set – Party Glam', 'Girl palazzo set for parties.', 'Palazzo Set', 'Party Wear', 'Tissue', 'GIRL', TRUE, TRUE),
    
    -- Jumpsuit
    ('Jumpsuit – Play Time', 'Girl casual jumpsuit in lycra.', 'Jumpsuit', 'Casual Wear', 'Lycra', 'GIRL', TRUE, TRUE),
    ('Jumpsuit – Party Chic', 'Girl party jumpsuit in scuba.', 'Jumpsuit', 'Party Wear', 'Scuba', 'GIRL', TRUE, TRUE),
    
    -- Sweaters
    ('Sweater – Winter Wool', 'Girl winter sweater in wool.', 'Sweaters', 'Winter Wear', 'Wool', 'GIRL', TRUE, TRUE),
    ('Sweater – Casual Crochet', 'Girl crochet sweater.', 'Sweaters', 'Winter Wear', 'Crochet', 'GIRL', TRUE, TRUE);

-- GIRL CATEGORY OPTIONS:
-- Co-ord Set, Dhoti Set, Dress, Dungaree, Ethnic Gown, Frock, Girls Jacket, 
-- Girls Kurta Set, Gown, Jumpsuit, Lehenga Choli, Palazzo Set, Patiala Set, 
-- Pattu Pavadai, Rompers, Saree, Sharara Set, Shorts Set, Skirt Set, Sweaters

-- SUBCATEGORY OPTIONS (Common):
-- Casual Wear, Ethnic Wear, Party Wear, Wedding Wear, Western Wear, Winter Wear

-- GIRL FABRIC OPTIONS:
-- Brocade, Chiffon, Crepe, Crochet, Wool, Fur, Jute, Lycra, Muslin, Net, 
-- Velvet, Organza, Polyester, Rayon, Satin, Scuba, Shimmer, Silk, Silk Blend, Tissue
