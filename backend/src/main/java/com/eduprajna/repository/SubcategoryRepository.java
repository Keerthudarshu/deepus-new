package com.eduprajna.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.eduprajna.entity.Subcategory;

public interface SubcategoryRepository extends JpaRepository<Subcategory, Long> {
    boolean existsByName(String name);
}
