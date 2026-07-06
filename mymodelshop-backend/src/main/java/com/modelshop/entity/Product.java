package com.modelshop.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "products")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Product {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String name;

    private String scale; // Tỷ lệ, e.g., "1/144", "1/100", "1/7"

    private String series; // Series/Dòng sản phẩm

    @Column(nullable = false)
    private Double price;

    @Column(nullable = false)
    private Integer stock;

    @Column(name = "image_url")
    private String imageUrl;

    @Column(columnDefinition = "TEXT")
    private String description;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "brand_id", nullable = false)
    private Brand brand;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    @Builder.Default
    private Double rating = 0.0;

    @Builder.Default
    @Column(name = "five_star_count")
    private Integer fiveStarCount = 0;

    @Builder.Default
    @Column(name = "rating_count")
    private Integer ratingCount = 0;

    public Integer getRatingCount() {
        if (ratingCount == null) {
            return fiveStarCount != null ? fiveStarCount : 0;
        }
        return ratingCount;
    }

    @Builder.Default
    @Column(name = "discount_percent")
    private Integer discountPercent = 0;
}
