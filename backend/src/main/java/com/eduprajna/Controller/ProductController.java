package com.eduprajna.Controller;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.ArrayList;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.eduprajna.entity.Product;
import com.eduprajna.entity.ProductVariant;
import com.eduprajna.entity.Gender;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.eduprajna.service.ProductService;
import com.eduprajna.service.StorageService;

@RestController
@RequestMapping("/api/admin/products")
@CrossOrigin(origins = { "http://localhost:3000", "http://127.0.0.1:3000" }, allowCredentials = "true")

public class ProductController {
    @Autowired
    private ProductService productService;

    @Autowired
    private StorageService storageService;

    @GetMapping
    public ResponseEntity<List<Product>> getAll(@RequestParam(required = false) String gender) {
        if (gender != null && !gender.isEmpty()) {
            try {
                Gender genderEnum = Gender.fromString(gender);
                return ResponseEntity.ok(productService.getActiveByGender(genderEnum));
            } catch (IllegalArgumentException e) {
                return ResponseEntity.badRequest().build();
            }
        }
        return ResponseEntity.ok(productService.getAll());
    }

    // Metadata for building valid dropdowns in the admin panel
    @GetMapping("/metadata")
    public ResponseEntity<Map<String, Object>> getMetadata(@RequestParam String gender) {
        Gender g = Gender.fromString(gender);
        Map<String, Object> meta = new HashMap<>();
        meta.put("categories", productService.getAllowedCategories(g));
        meta.put("subcategories", productService.getAllowedSubcategories());
        meta.put("fabrics", productService.getAllowedFabrics(g));
        return ResponseEntity.ok(meta);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Product> getById(@PathVariable Long id) {
        Product p = productService.getById(id);
        if (p == null)
            return ResponseEntity.notFound().build();
        return ResponseEntity.ok(p);
    }

    @PostMapping(consumes = { "multipart/form-data" })
    public ResponseEntity<Product> create(
            @RequestPart("product") Product p,
            @RequestParam(required = false) Map<String, MultipartFile> allFiles,
            @RequestPart(value = "variants", required = false) String variantsJson) throws IOException {
        // Handle product-level images
        if (allFiles != null) {
            MultipartFile mainImage = allFiles.get("mainImage");
            MultipartFile subImage1 = allFiles.get("subImage1");
            MultipartFile subImage2 = allFiles.get("subImage2");
            MultipartFile subImage3 = allFiles.get("subImage3");

            if (mainImage != null && !mainImage.isEmpty()) {
                p.setMainImage(storageService.store(mainImage));
            }
            if (subImage1 != null && !subImage1.isEmpty()) {
                p.setSubImage1(storageService.store(subImage1));
            }
            if (subImage2 != null && !subImage2.isEmpty()) {
                p.setSubImage2(storageService.store(subImage2));
            }
            if (subImage3 != null && !subImage3.isEmpty()) {
                p.setSubImage3(storageService.store(subImage3));
            }
        }

        // Handle variants if provided
        if (variantsJson != null && !variantsJson.isBlank()) {
            List<ProductVariant> variants = new ObjectMapper().readValue(variantsJson,
                    new TypeReference<List<ProductVariant>>() {
                    });
            for (int i = 0; i < variants.size(); i++) {
                ProductVariant variant = variants.get(i);

                p.addVariant(variant);
            }
        }

        Product saved = productService.save(p);
        return ResponseEntity.ok(saved);
    }

    @PutMapping(value = "/{id}", consumes = { "application/json" })
    @Transactional
    public ResponseEntity<Product> updateJson(
            @PathVariable Long id,
            @RequestBody Product p) {
        org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(ProductController.class);
        if (p.getVariants() != null) {
            p.getVariants().forEach(v -> log.info("Incoming JSON variant: id={}, color={}, stock={}, price={}",
                    v.getId(), v.getColor(), v.getStockQuantity(), v.getPrice()));
        }
        return ResponseEntity.ok(productService.updateProduct(id, p));
    }

    @PutMapping("/{productId}/variants/{variantId}/stock")
    public ResponseEntity<Map<String, Object>> updateVariantStock(
            @PathVariable Long productId,
            @PathVariable Long variantId,
            @RequestBody Map<String, Object> body) {
        Integer stockQuantity = null;
        if (body != null && body.get("stockQuantity") != null) {
            Object raw = body.get("stockQuantity");
            if (raw instanceof Number) {
                stockQuantity = ((Number) raw).intValue();
            } else {
                try {
                    stockQuantity = Integer.parseInt(raw.toString());
                } catch (NumberFormatException ignored) {
                }
            }
        }

        if (stockQuantity == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "stockQuantity is required");
            return ResponseEntity.badRequest().body(error);
        }

        try {
            ProductVariant updated = productService.updateVariantStock(productId, variantId, stockQuantity);
            Map<String, Object> response = new HashMap<>();
            response.put("productId", productId);
            response.put("variantId", variantId);
            response.put("stockQuantity", updated.getStockQuantity());
            response.put("inStock", updated.getInStock());
            return ResponseEntity.ok(response);
        } catch (RuntimeException ex) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", ex.getMessage());
            return ResponseEntity.status(404).body(error);
        }
    }

    @PutMapping(value = "/{id}", consumes = { "multipart/form-data" })
    public ResponseEntity<Product> updateMultipart(
            @PathVariable Long id,
            @RequestPart("product") Product p,
            @RequestParam(required = false) Map<String, MultipartFile> allFiles,
            @RequestPart(value = "variants", required = false) String variantsJson) throws IOException {
        p.setId(id);

        // Update product-level images if provided
        if (allFiles != null) {
            MultipartFile mainImage = allFiles.get("mainImage");
            MultipartFile subImage1 = allFiles.get("subImage1");
            MultipartFile subImage2 = allFiles.get("subImage2");
            MultipartFile subImage3 = allFiles.get("subImage3");

            if (mainImage != null && !mainImage.isEmpty()) {
                p.setMainImage(storageService.store(mainImage));
            }
            if (subImage1 != null && !subImage1.isEmpty()) {
                p.setSubImage1(storageService.store(subImage1));
            }
            if (subImage2 != null && !subImage2.isEmpty()) {
                p.setSubImage2(storageService.store(subImage2));
            }
            if (subImage3 != null && !subImage3.isEmpty()) {
                p.setSubImage3(storageService.store(subImage3));
            }
        }

        // Handle variants if provided
        if (variantsJson != null && !variantsJson.isBlank()) {
            List<ProductVariant> variants = new ObjectMapper().readValue(variantsJson,
                    new TypeReference<List<ProductVariant>>() {
                    });
            // Clear existing variants
            p.getVariants().clear();

            // Add new variants
            for (int i = 0; i < variants.size(); i++) {
                ProductVariant variant = variants.get(i);

                p.addVariant(variant);
            }
        }

        return ResponseEntity.ok(productService.save(p));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        // Load product to delete product-level images before deleting DB row
        try {
            Product existing = productService.getById(id);
            if (existing != null) {
                if (existing.getMainImage() != null) {
                    String filename = storageService.extractFilenameFromUrl(existing.getMainImage());
                    if (filename != null) storageService.delete(filename);
                }
                if (existing.getSubImage1() != null) {
                    String filename = storageService.extractFilenameFromUrl(existing.getSubImage1());
                    if (filename != null) storageService.delete(filename);
                }
                if (existing.getSubImage2() != null) {
                    String filename = storageService.extractFilenameFromUrl(existing.getSubImage2());
                    if (filename != null) storageService.delete(filename);
                }
                if (existing.getSubImage3() != null) {
                    String filename = storageService.extractFilenameFromUrl(existing.getSubImage3());
                    if (filename != null) storageService.delete(filename);
                }
            }
        } catch (Exception ignored) {
            // Ignore errors during image deletion; proceed to delete DB row
        }
        productService.delete(id);
        return ResponseEntity.noContent().build();
    }

    // Serve uploaded images via API so frontend can display them
    @GetMapping("/images/{filename:.+}")
    public ResponseEntity<Resource> getImage(@PathVariable String filename) throws IOException {
        // If filename contains path separators, extract just the filename
        if (filename.contains("/")) {
            filename = filename.substring(filename.lastIndexOf('/') + 1);
        }
        Resource resource = storageService.loadAsResource(filename);
        MediaType contentType = storageService.probeMediaType(filename);
        return ResponseEntity.ok()
                .header(HttpHeaders.CACHE_CONTROL, "max-age=86400, public")
                .contentType(contentType)
                .body(resource);
    }

    // List all stored image filenames (or absolute URLs)
    @GetMapping("/images")
    public ResponseEntity<List<String>> listImages() {
        List<String> files = storageService.listAll();
        // Convert filenames to API URLs for convenience
        List<String> urls = files.stream()
                .map(name -> "/api/admin/products/images/" + name)
                .collect(Collectors.toList());
        return ResponseEntity.ok(urls);
    }
}