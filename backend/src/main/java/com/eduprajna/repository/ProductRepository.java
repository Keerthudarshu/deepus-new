package com.eduprajna.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

import com.eduprajna.entity.Gender;
import com.eduprajna.entity.Product;

public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByGender(Gender gender);
    List<Product> findByGenderAndIsActiveTrue(Gender gender);
}
// CategoryRepository.java, UserRepository.java, OrderRepository.java, OrderItemRepository.java