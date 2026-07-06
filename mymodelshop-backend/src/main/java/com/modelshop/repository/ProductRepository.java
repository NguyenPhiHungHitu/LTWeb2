package com.modelshop.repository;

import com.modelshop.entity.Brand;
import com.modelshop.entity.Category;
import com.modelshop.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByCategory(Category category);
    List<Product> findByBrand(Brand brand);
    List<Product> findByNameContainingIgnoreCase(String name);
    List<Product> findByBrandId(Long brandId);
    List<Product> findByCategoryId(Long categoryId);

    @Query("SELECT p FROM Product p ORDER BY p.fiveStarCount DESC, p.id DESC")
    List<Product> findFeaturedProducts(Pageable pageable);

    @Query(value = "SELECT p.* FROM products p LEFT JOIN order_details od ON od.product_id = p.id GROUP BY p.id ORDER BY COALESCE(SUM(od.quantity), 0) DESC, p.id DESC", nativeQuery = true)
    List<Product> findBestSellers(Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.discountPercent > 0 ORDER BY p.discountPercent DESC, p.id DESC")
    List<Product> findPromoProducts(Pageable pageable);
}
