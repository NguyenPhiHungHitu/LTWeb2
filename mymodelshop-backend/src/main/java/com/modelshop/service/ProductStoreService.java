package com.modelshop.service;

import com.modelshop.entity.ProductStore;
import java.util.List;

public interface ProductStoreService {
    List<ProductStore> getAllStores();
    ProductStore getStoreById(Long id);
    List<ProductStore> getStoresByProductId(Long productId);
    ProductStore createStore(ProductStore productStore);
    ProductStore updateStore(Long id, ProductStore productStore);
    void deleteStore(Long id);
}
