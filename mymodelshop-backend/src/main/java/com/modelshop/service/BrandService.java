package com.modelshop.service;

import com.modelshop.entity.Brand;

import java.util.List;

public interface BrandService {
    List<Brand> getAllBrands();
    Brand getBrandById(Long id);
    Brand createBrand(Brand brand);
    Brand updateBrand(Long id, Brand brandDetails);
    void deleteBrand(Long id);
}
