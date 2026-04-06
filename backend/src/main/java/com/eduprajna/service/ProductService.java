package com.eduprajna.service;

import java.util.List;
import java.util.Map;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.eduprajna.entity.Gender;
import com.eduprajna.entity.Product;
import com.eduprajna.repository.CartItemRepository;
import com.eduprajna.repository.OrderItemRepository;
import com.eduprajna.repository.ProductRepository;
import com.eduprajna.repository.WishlistItemRepository;
import java.util.ArrayList;
import java.util.Comparator;

@Service
public class ProductService {
    @PersistenceContext
    private EntityManager entityManager;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private WishlistItemRepository wishlistItemRepository;
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(ProductService.class);

        // Allowed values when gender is BOY. Keys are uppercase for case-insensitive matching,
        // values preserve the canonical casing stored in the database.
        private static final Map<String, String> BOY_CATEGORY_MAP = Map.ofEntries(
            Map.entry("KURTHA SETS", "Kurtha Sets"),
            Map.entry("BANDI SETS", "Bandi Sets"),
            Map.entry("SETS", "Sets"),
            Map.entry("BLAZERS", "Blazers"),
            Map.entry("SUITS", "Suits"),
            Map.entry("SHIRTS", "Shirts"),
            Map.entry("JACKETS", "Jackets"),
            Map.entry("DHOTI SETS", "Dhoti Sets"),
            Map.entry("CO-ORD SET", "Co-ord Set"),
            Map.entry("TROUSERS", "Trousers"),
            Map.entry("WAISTCOAT", "Waistcoat"),
            Map.entry("COAT SUIT", "Coat Suit"));

        private static final Map<String, String> BOY_SUBCATEGORY_MAP = Map.ofEntries(
            Map.entry("CASUAL WEAR", "Casual Wear"),
            Map.entry("ETHNIC WEAR", "Ethnic Wear"),
            Map.entry("PARTY WEAR", "Party Wear"),
            Map.entry("WEDDING WEAR", "Wedding Wear"),
            Map.entry("WESTERN WEAR", "Western Wear"),
            Map.entry("WINTER WEAR", "Winter Wear"));

        private static final Map<String, String> BOY_FABRIC_MAP = Map.ofEntries(
            Map.entry("CORDUROY", "Corduroy"),
            Map.entry("COTTON", "Cotton"),
            Map.entry("COTTON BLEND", "Cotton Blend"),
            Map.entry("DENIM", "Denim"),
            Map.entry("GEORGETTE", "Georgette"),
            Map.entry("LINEN", "Linen"),
            Map.entry("RAYON", "Rayon"));

    // Allowed values when gender is GIRL
    private static final Map<String, String> GIRL_CATEGORY_MAP = Map.ofEntries(
        Map.entry("CO-ORD SET", "Co-ord Set"),
        Map.entry("CO-ORD SETS", "Co-ord Set"),
        Map.entry("DHOTI SET", "Dhoti Set"),
        Map.entry("DRESS", "Dress"),
        Map.entry("DUNGAREE", "Dungaree"),
        Map.entry("ETHNIC GOWN", "Ethnic Gown"),
        Map.entry("FROCK", "Frock"),
        Map.entry("GIRLS JACKET", "Girls Jacket"),
        Map.entry("GIRLS KURTA SET", "Girls Kurta Set"),
        Map.entry("KURTA SET", "Girls Kurta Set"),
        Map.entry("KURTA SETS", "Girls Kurta Set"),
        Map.entry("KURTHA SET", "Girls Kurta Set"),
        Map.entry("KURTHA SETS", "Girls Kurta Set"),
        Map.entry("GOWN", "Gown"),
        Map.entry("JUMPSUIT", "Jumpsuit"),
        Map.entry("LEHENGA CHOLI", "Lehenga Choli"),
        Map.entry("PALAZZO SET", "Palazzo Set"),
        Map.entry("PATIALA SET", "Patiala Set"),
        Map.entry("PATTU PAVADAI", "Pattu Pavadai"),
        Map.entry("ROMPERS", "Rompers"),
        Map.entry("SAREE", "Saree"),
        Map.entry("SHARARA SET", "Sharara Set"),
        Map.entry("SHORTS SET", "Shorts Set"),
        Map.entry("SKIRT SET", "Skirt Set"),
        Map.entry("SWEATERS", "Sweaters"));

    // Subcategory is common for both genders
    private static final Map<String, String> COMMON_SUBCATEGORY_MAP = Map.ofEntries(
        Map.entry("CASUAL WEAR", "Casual Wear"),
        Map.entry("ETHNIC WEAR", "Ethnic Wear"),
        Map.entry("PARTY WEAR", "Party Wear"),
        Map.entry("WEDDING WEAR", "Wedding Wear"),
        Map.entry("WESTERN WEAR", "Western Wear"),
        Map.entry("WINTER WEAR", "Winter Wear"));

    private static final Map<String, String> GIRL_FABRIC_MAP = Map.ofEntries(
        Map.entry("BROCADE", "Brocade"),
        Map.entry("CHIFFON", "Chiffon"),
        Map.entry("CREPE", "Crepe"),
        Map.entry("CROCHET", "Crochet"),
        Map.entry("WOOL", "Wool"),
        Map.entry("FUR", "Fur"),
        Map.entry("JUTE", "Jute"),
        Map.entry("LYCRA", "Lycra"),
        Map.entry("MUSLIN", "Muslin"),
        Map.entry("NET", "Net"),
        Map.entry("VELVET", "Velvet"),
        Map.entry("ORGANZA", "Organza"),
        Map.entry("POLYESTER", "Polyester"),
        Map.entry("RAYON", "Rayon"),
        Map.entry("SATIN", "Satin"),
        Map.entry("SCUBA", "Scuba"),
        Map.entry("SHIMMER", "Shimmer"),
        Map.entry("SILK", "Silk"),
        Map.entry("SILK BLEND", "Silk Blend"),
        Map.entry("TISSUE", "Tissue"));

    public List<String> getAllowedCategories(Gender gender) {
        List<String> list = new ArrayList<>();
        if (gender == Gender.BOY) {
            list.addAll(BOY_CATEGORY_MAP.values());
        } else if (gender == Gender.GIRL) {
            list.addAll(GIRL_CATEGORY_MAP.values());
        }
        list.sort(Comparator.naturalOrder());
        return list;
    }

    public List<String> getAllowedSubcategories() {
        List<String> list = new ArrayList<>(COMMON_SUBCATEGORY_MAP.values());
        list.sort(Comparator.naturalOrder());
        return list;
    }

    public List<String> getAllowedFabrics(Gender gender) {
        List<String> list = new ArrayList<>();
        if (gender == Gender.BOY) {
            list.addAll(BOY_FABRIC_MAP.values());
        } else if (gender == Gender.GIRL) {
            list.addAll(GIRL_FABRIC_MAP.values());
        }
        list.sort(Comparator.naturalOrder());
        return list;
    }

    public List<Product> getAll() {
        return productRepository.findAll();
    }

    public List<Product> getByGender(Gender gender) {
        return productRepository.findByGender(gender);
    }

    public List<Product> getActiveByGender(Gender gender) {
        return productRepository.findByGenderAndIsActiveTrue(gender);
    }

    private String normalizeBoyValue(String value, Map<String, String> allowed, String fieldName) {
        if (value == null || value.trim().isEmpty()) {
            throw new IllegalArgumentException(fieldName + " is required when gender is BOY");
        }
        // Handle comma-separated values for fabric (multiple fabrics)
        if (fieldName.equals("fabric")) {
            String[] parts = value.split(",");
            StringBuilder normalized = new StringBuilder();
            for (int i = 0; i < parts.length; i++) {
                String part = parts[i].trim();
                String canonical = allowed.get(part.toUpperCase());
                if (canonical == null) {
                        throw new IllegalArgumentException("Invalid " + fieldName + " '" + part + "' for gender BOY. Allowed: "
                            + String.join(", ", allowed.values()));
                }
                if (i > 0) normalized.append(", ");
                normalized.append(canonical);
            }
            return normalized.toString();
        }
        String canonical = allowed.get(value.trim().toUpperCase());
        if (canonical == null) {
                throw new IllegalArgumentException("Invalid " + fieldName + " '" + value + "' for gender BOY. Allowed: "
                    + String.join(", ", allowed.values()));
        }
        return canonical;
    }

    private String normalizeGirlValue(String value, Map<String, String> allowed, String fieldName) {
        if (value == null || value.trim().isEmpty()) {
            throw new IllegalArgumentException(fieldName + " is required when gender is GIRL");
        }
        // Handle comma-separated values for fabric (multiple fabrics)
        if (fieldName.equals("fabric")) {
            String[] parts = value.split(",");
            StringBuilder normalized = new StringBuilder();
            for (int i = 0; i < parts.length; i++) {
                String part = parts[i].trim();
                String canonical = allowed.get(part.toUpperCase());
                if (canonical == null) {
                        throw new IllegalArgumentException("Invalid " + fieldName + " '" + part + "' for gender GIRL. Allowed: "
                            + String.join(", ", allowed.values()));
                }
                if (i > 0) normalized.append(", ");
                normalized.append(canonical);
            }
            return normalized.toString();
        }
        String canonical = allowed.get(value.trim().toUpperCase());
        if (canonical == null) {
                throw new IllegalArgumentException("Invalid " + fieldName + " '" + value + "' for gender GIRL. Allowed: "
                    + String.join(", ", allowed.values()));
        }
        return canonical;
    }

    private void validateGenderAndNormalize(Product product) {
        if (product.getGender() == null) {
            throw new IllegalArgumentException("gender is required");
        }
        log.info("Normalizing: gender={}, category='{}', subcategory='{}', fabric='{}'",
                product.getGender(), product.getCategory(), product.getSubcategory(), product.getFabric());
        if (product.getGender() == Gender.BOY) {
            product.setCategory(normalizeBoyValue(product.getCategory(), BOY_CATEGORY_MAP, "category"));
            product.setSubcategory(normalizeBoyValue(product.getSubcategory(), COMMON_SUBCATEGORY_MAP, "subcategory"));
            product.setFabric(normalizeBoyValue(product.getFabric(), BOY_FABRIC_MAP, "fabric"));
        } else if (product.getGender() == Gender.GIRL) {
            product.setCategory(normalizeGirlValue(product.getCategory(), GIRL_CATEGORY_MAP, "category"));
            product.setSubcategory(normalizeGirlValue(product.getSubcategory(), COMMON_SUBCATEGORY_MAP, "subcategory"));
            product.setFabric(normalizeGirlValue(product.getFabric(), GIRL_FABRIC_MAP, "fabric"));
        }
    }

    @Transactional
    public com.eduprajna.entity.ProductVariant updateVariantStock(Long productId, Long variantId, Integer stockQuantity) {
        if (stockQuantity == null) {
            throw new IllegalArgumentException("stockQuantity is required");
        }

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found with id: " + productId));

        com.eduprajna.entity.ProductVariant variant = product.getVariants().stream()
                .filter(v -> v.getId().equals(variantId))
                .findFirst()
                .orElseThrow(() -> new RuntimeException(
                        "Variant not found with id: " + variantId + " for product " + productId));

        variant.setStockQuantity(stockQuantity);
        variant.setInStock(stockQuantity > 0);

        // Update product-level availability flag based on any variant
        boolean anyInStock = product.getVariants().stream().anyMatch(v -> {
            Integer qty = v.getStockQuantity();
            Boolean explicit = v.getInStock();
            return (qty != null && qty > 0) || Boolean.TRUE.equals(explicit);
        });
        product.setInStock(anyInStock);

        productRepository.save(product);
        entityManager.flush();
        return variant;
    }

    @Transactional
    public Product updateProduct(Long id, Product incomingProduct) {
        // Fetch the existing managed product
        Product existing = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found with id: " + id));

        // Update product-level fields
        if (incomingProduct.getName() != null)
            existing.setName(incomingProduct.getName());
        if (incomingProduct.getDescription() != null)
            existing.setDescription(incomingProduct.getDescription());
        if (incomingProduct.getCategory() != null)
            existing.setCategory(incomingProduct.getCategory());
        if (incomingProduct.getSubcategory() != null)
            existing.setSubcategory(incomingProduct.getSubcategory());
        if (incomingProduct.getFabric() != null)
            existing.setFabric(incomingProduct.getFabric());
        if (incomingProduct.getGender() != null)
            existing.setGender(incomingProduct.getGender());
        if (incomingProduct.getInStock() != null)
            existing.setInStock(incomingProduct.getInStock());
        if (incomingProduct.getIsActive() != null)
            existing.setIsActive(incomingProduct.getIsActive());

        // Update variants if provided. Prefer ID match, fall back to color to handle
        // payloads
        // that omit variant IDs (common in older clients) so stock updates still
        // persist.
        if (incomingProduct.getVariants() != null && !incomingProduct.getVariants().isEmpty()) {
            for (com.eduprajna.entity.ProductVariant incomingVariant : incomingProduct.getVariants()) {
                com.eduprajna.entity.ProductVariant target = null;

                log.info("Variant update request: product={}, incomingId={}, color={}, stock={}, price={}",
                        id,
                        incomingVariant.getId(),
                        incomingVariant.getColor(),
                        incomingVariant.getStockQuantity(),
                        incomingVariant.getPrice());

                // 1) Primary match on ID
                if (incomingVariant.getId() != null) {
                    for (com.eduprajna.entity.ProductVariant existingVariant : existing.getVariants()) {
                        if (existingVariant.getId().equals(incomingVariant.getId())) {
                            target = existingVariant;
                            break;
                        }
                    }
                }

                // 2) Fallback match on color (case-insensitive) when ID is missing
                if (target == null && incomingVariant.getColor() != null) {
                    final String incomingColor = incomingVariant.getColor().trim().toLowerCase();
                    for (com.eduprajna.entity.ProductVariant existingVariant : existing.getVariants()) {
                        final String existingColor = existingVariant.getColor() == null ? ""
                                : existingVariant.getColor().trim().toLowerCase();
                        if (!existingColor.isEmpty() && existingColor.equals(incomingColor)) {
                            target = existingVariant;
                            log.info("Matched variant by color: product={}, color={}, existingId={}", id, incomingColor,
                                    existingVariant.getId());
                            break;
                        }
                    }
                }

                // 3) If still not found, attach as a new variant to keep payload and DB in sync
                if (target == null) {
                    target = new com.eduprajna.entity.ProductVariant();
                    target.setProduct(existing);
                    existing.getVariants().add(target);
                    log.info("No match found; creating new variant for product={}, color={}, incomingId={}", id,
                            incomingVariant.getColor(), incomingVariant.getId());
                }

                // Update all variant fields when provided in payload
                if (incomingVariant.getPrice() != null) {
                    target.setPrice(incomingVariant.getPrice());
                }
                if (incomingVariant.getOriginalPrice() != null) {
                    target.setOriginalPrice(incomingVariant.getOriginalPrice());
                }
                if (incomingVariant.getStockQuantity() != null) {
                    target.setStockQuantity(incomingVariant.getStockQuantity());
                }
                if (incomingVariant.getInStock() != null) {
                    target.setInStock(incomingVariant.getInStock());
                }
                if (incomingVariant.getColor() != null) {
                    target.setColor(incomingVariant.getColor());
                }
                if (incomingVariant.getWeightValue() != null) {
                    target.setWeightValue(incomingVariant.getWeightValue());
                }
                if (incomingVariant.getWeightUnit() != null) {
                    target.setWeightUnit(incomingVariant.getWeightUnit());
                }
                // Variant images are no longer supported; images are at product level

                log.info("Variant persisted: product={}, targetId={}, color={}, stock={}",
                        id,
                        target.getId(),
                        target.getColor(),
                        target.getStockQuantity());
            }
        }

        // Save and flush to ensure changes are persisted immediately
        validateGenderAndNormalize(existing);
        Product saved = productRepository.save(existing);
        entityManager.flush();
        return saved;
    }

    @Transactional
    public Product save(Product p) {
        validateGenderAndNormalize(p);
        if (p.getVariants() != null) {
            for (com.eduprajna.entity.ProductVariant v : p.getVariants()) {
                v.setProduct(p);
            }
            // Only set product-level fields from first variant if this is a NEW product
            // with single variant
            // Don't do this for existing products with multiple variants
            if (!p.getVariants().isEmpty() && (p.getId() == null || p.getVariants().size() == 1)) {
                com.eduprajna.entity.ProductVariant first = p.getVariants().get(0);
                if (p.getId() == null) { // Only set on new products
                    p.setPrice(first.getPrice());
                    p.setOriginalPrice(first.getOriginalPrice());
                    p.setStockQuantity(first.getStockQuantity());
                }
            }
        }
        Product saved = productRepository.save(p);
        entityManager.flush();
        return saved;
    }

    @Transactional
    public void delete(Long id) {
        // First find the product
        Product product = productRepository.findById(id).orElse(null);
        if (product != null) {
            // Delete all related entities first to avoid foreign key constraint violations
            cartItemRepository.deleteByProduct(product);
            orderItemRepository.deleteByProduct(product);
            wishlistItemRepository.deleteByProduct(product);

            // Now delete the product itself
            productRepository.deleteById(id);
        }
    }

    public Product getById(Long id) {
        return productRepository.findById(id).orElse(null);
    }

}