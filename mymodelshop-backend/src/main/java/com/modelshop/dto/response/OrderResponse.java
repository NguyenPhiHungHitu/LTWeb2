package com.modelshop.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderResponse {
    private Long id;
    private Long userId;
    private String username;
    private LocalDateTime orderDate;
    private String fullName;
    private String phone;
    private String address;
    private Double totalPrice;
    private String status;
    private String note;
    private List<OrderDetailResponse> orderDetails;

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class OrderDetailResponse {
        private Long id;
        private Long productId;
        private String productName;
        private String productImageUrl;
        private Double price;
        private Integer quantity;
    }
}
