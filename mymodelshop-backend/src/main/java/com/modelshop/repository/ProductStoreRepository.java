package com.modelshop.repository;

import com.modelshop.entity.ProductStore;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductStoreRepository extends JpaRepository<ProductStore, Long> {
    List<ProductStore> findByProductId(Long productId);
}
