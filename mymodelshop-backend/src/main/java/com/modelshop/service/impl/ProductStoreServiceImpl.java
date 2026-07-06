package com.modelshop.service.impl;

import com.modelshop.entity.Product;
import com.modelshop.repository.ProductRepository;
import com.modelshop.entity.ProductStore;
import com.modelshop.exception.ResourceNotFoundException;
import com.modelshop.repository.ProductStoreRepository;
import com.modelshop.service.ProductStoreService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProductStoreServiceImpl implements ProductStoreService {

    @Autowired
    private ProductStoreRepository productStoreRepository;

    @Autowired
    private ProductRepository productRepository;

    @Override
    public List<ProductStore> getAllStores() {
        return productStoreRepository.findAll();
    }

    @Override
    public ProductStore getStoreById(Long id) {
        return productStoreRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("ProductStore not found with id: " + id));
    }

    @Override
    public List<ProductStore> getStoresByProductId(Long productId) {
        return productStoreRepository.findByProductId(productId);
    }

    @Override
    @Transactional
    public ProductStore createStore(ProductStore productStore) {
        ProductStore savedStore = productStoreRepository.save(productStore);
        
        // Update product stock
        Product product = productRepository.findById(productStore.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productStore.getProductId()));
        
        int qtyToAdd = 0;
        try {
            qtyToAdd = Integer.parseInt(productStore.getQty());
        } catch (NumberFormatException e) {
            // Ignore format exceptions
        }
        
        if (qtyToAdd > 0) {
            int currentStock = product.getStock() != null ? product.getStock() : 0;
            product.setStock(currentStock + qtyToAdd);
            productRepository.save(product);
        }
        
        return savedStore;
    }

    @Override
    @Transactional
    public ProductStore updateStore(Long id, ProductStore productStoreDetails) {
        ProductStore store = getStoreById(id);
        store.setProductId(productStoreDetails.getProductId());
        store.setPriceroot(productStoreDetails.getPriceroot());
        store.setQty(productStoreDetails.getQty());
        store.setCreatedBy(productStoreDetails.getCreatedBy());
        store.setUpdatedBy(productStoreDetails.getUpdatedBy());
        return productStoreRepository.save(store);
    }

    @Override
    @Transactional
    public void deleteStore(Long id) {
        ProductStore store = getStoreById(id);
        productStoreRepository.delete(store);
    }
}
