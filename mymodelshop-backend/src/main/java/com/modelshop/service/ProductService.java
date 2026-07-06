package com.modelshop.service;

import com.modelshop.dto.request.ProductRequest;
import com.modelshop.dto.response.ProductResponse;

import java.util.List;

public interface ProductService {
    List<ProductResponse> getAllProducts();
    ProductResponse getProductById(Long id);
    ProductResponse createProduct(ProductRequest productRequest);
    ProductResponse updateProduct(Long id, ProductRequest productRequest);
    void deleteProduct(Long id);
    List<ProductResponse> getProductsByCategory(Long categoryId);
    List<ProductResponse> getProductsByBrand(Long brandId);
    List<ProductResponse> searchProducts(String query);
    List<ProductResponse> getFeaturedProducts();
    List<ProductResponse> getBestSellers();
    List<ProductResponse> getPromoProducts();
    ProductResponse rateProduct(Long id, int stars);
}
