package com.modelshop.service;

import com.modelshop.entity.Banner;
import java.util.List;

public interface BannerService {
    List<Banner> getAllBanners();
    List<Banner> getActiveBanners();
    Banner getBannerById(Long id);
    Banner createBanner(Banner banner);
    Banner updateBanner(Long id, Banner bannerDetails);
    void deleteBanner(Long id);
    Banner toggleActive(Long id);
}
