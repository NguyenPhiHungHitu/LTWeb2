package com.modelshop.controller;

import com.modelshop.dto.response.ApiResponse;
import com.modelshop.entity.ProductStore;
import com.modelshop.service.ProductStoreService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/product-stores")
public class ProductStoreController {

    @Autowired
    private ProductStoreService productStoreService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<ProductStore>>> getAllStores() {
        return ResponseEntity.ok(ApiResponse.success(productStoreService.getAllStores()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ProductStore>> getStoreById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(productStoreService.getStoreById(id)));
    }

    @GetMapping("/product/{productId}")
    public ResponseEntity<ApiResponse<List<ProductStore>>> getStoresByProductId(@PathVariable Long productId) {
        return ResponseEntity.ok(ApiResponse.success(productStoreService.getStoresByProductId(productId)));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ProductStore>> createStore(@RequestBody ProductStore productStore) {
        return ResponseEntity.ok(ApiResponse.success("Product import record created", productStoreService.createStore(productStore)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ProductStore>> updateStore(@PathVariable Long id, @RequestBody ProductStore productStore) {
        return ResponseEntity.ok(ApiResponse.success("Product import record updated", productStoreService.updateStore(id, productStore)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteStore(@PathVariable Long id) {
        productStoreService.deleteStore(id);
        return ResponseEntity.ok(ApiResponse.success("Product import record deleted", null));
    }
}
