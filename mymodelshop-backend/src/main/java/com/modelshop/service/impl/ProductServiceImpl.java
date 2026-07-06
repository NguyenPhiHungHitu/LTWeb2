package com.modelshop.service.impl;

import com.modelshop.dto.request.ProductRequest;
import com.modelshop.dto.response.ProductResponse;
import com.modelshop.entity.Brand;
import com.modelshop.entity.Category;
import com.modelshop.entity.Product;
import com.modelshop.exception.ResourceNotFoundException;
import com.modelshop.repository.BrandRepository;
import com.modelshop.repository.CategoryRepository;
import com.modelshop.repository.ProductRepository;
import com.modelshop.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProductServiceImpl implements ProductService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private BrandRepository brandRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Override
    public List<ProductResponse> getAllProducts() {
        return productRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public ProductResponse getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        return mapToResponse(product);
    }

    @Override
    @Transactional
    public ProductResponse createProduct(ProductRequest productRequest) {
        Brand brand = brandRepository.findById(productRequest.getBrandId())
                .orElseThrow(() -> new ResourceNotFoundException("Brand not found with id: " + productRequest.getBrandId()));

        Category category = categoryRepository.findById(productRequest.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + productRequest.getCategoryId()));

        Product product = Product.builder()
                .name(productRequest.getName())
                .scale(productRequest.getScale())
                .series(productRequest.getSeries())
                .price(productRequest.getPrice())
                .stock(productRequest.getStock())
                .imageUrl(productRequest.getImageUrl())
                .description(productRequest.getDescription())
                .brand(brand)
                .category(category)
                .rating(productRequest.getRating() != null ? productRequest.getRating() : 0.0)
                .fiveStarCount(productRequest.getFiveStarCount() != null ? productRequest.getFiveStarCount() : 0)
                .discountPercent(productRequest.getDiscountPercent() != null ? productRequest.getDiscountPercent() : 0)
                .build();

        Product savedProduct = productRepository.save(product);
        return mapToResponse(savedProduct);
    }

    @Override
    @Transactional
    public ProductResponse updateProduct(Long id, ProductRequest productRequest) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));

        Brand brand = brandRepository.findById(productRequest.getBrandId())
                .orElseThrow(() -> new ResourceNotFoundException("Brand not found with id: " + productRequest.getBrandId()));

        Category category = categoryRepository.findById(productRequest.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + productRequest.getCategoryId()));

        product.setName(productRequest.getName());
        product.setScale(productRequest.getScale());
        product.setSeries(productRequest.getSeries());
        product.setPrice(productRequest.getPrice());
        product.setStock(productRequest.getStock());
        product.setImageUrl(productRequest.getImageUrl());
        product.setDescription(productRequest.getDescription());
        product.setBrand(brand);
        product.setCategory(category);
        product.setRating(productRequest.getRating() != null ? productRequest.getRating() : 0.0);
        product.setFiveStarCount(productRequest.getFiveStarCount() != null ? productRequest.getFiveStarCount() : 0);
        product.setDiscountPercent(productRequest.getDiscountPercent() != null ? productRequest.getDiscountPercent() : 0);

        Product updatedProduct = productRepository.save(product);
        return mapToResponse(updatedProduct);
    }

    @Override
    @Transactional
    public void deleteProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        productRepository.delete(product);
    }

    @Override
    public List<ProductResponse> getProductsByCategory(Long categoryId) {
        return productRepository.findByCategoryId(categoryId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<ProductResponse> getProductsByBrand(Long brandId) {
        return productRepository.findByBrandId(brandId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<ProductResponse> searchProducts(String query) {
        return productRepository.findByNameContainingIgnoreCase(query).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<ProductResponse> getFeaturedProducts() {
        return productRepository.findFeaturedProducts(PageRequest.of(0, 6)).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<ProductResponse> getBestSellers() {
        return productRepository.findBestSellers(PageRequest.of(0, 6)).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<ProductResponse> getPromoProducts() {
        return productRepository.findPromoProducts(PageRequest.of(0, 6)).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @org.springframework.transaction.annotation.Transactional
    public ProductResponse rateProduct(Long id, int stars) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new com.modelshop.exception.ResourceNotFoundException("Product not found with id: " + id));

        int currentCount = product.getRatingCount();
        double currentRating = product.getRating() != null ? product.getRating() : 0.0;

        int newCount = currentCount + 1;
        double newRating = ((currentRating * currentCount) + stars) / (double) newCount;

        // Round to 1 decimal place
        newRating = Math.round(newRating * 10.0) / 10.0;

        product.setRatingCount(newCount);
        product.setRating(newRating);

        if (stars == 5) {
            product.setFiveStarCount((product.getFiveStarCount() != null ? product.getFiveStarCount() : 0) + 1);
        }

        Product savedProduct = productRepository.save(product);
        return mapToResponse(savedProduct);
    }

    private ProductResponse mapToResponse(Product product) {
        return ProductResponse.builder()
                .id(product.getId())
                .name(product.getName())
                .scale(product.getScale())
                .series(product.getSeries())
                .price(product.getPrice())
                .stock(product.getStock())
                .imageUrl(product.getImageUrl())
                .description(product.getDescription())
                .brandId(product.getBrand().getId())
                .brandName(product.getBrand().getName())
                .categoryId(product.getCategory().getId())
                .categoryName(product.getCategory().getName())
                .rating(product.getRating() != null ? product.getRating() : 0.0)
                .fiveStarCount(product.getFiveStarCount() != null ? product.getFiveStarCount() : 0)
                .discountPercent(product.getDiscountPercent() != null ? product.getDiscountPercent() : 0)
                .build();
    }
}
