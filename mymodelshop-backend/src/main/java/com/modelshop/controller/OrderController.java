package com.modelshop.controller;

import com.modelshop.dto.request.OrderRequest;
import com.modelshop.dto.response.ApiResponse;
import com.modelshop.dto.response.OrderResponse;
import com.modelshop.exception.BadRequestException;
import com.modelshop.security.UserPrincipal;
import com.modelshop.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @PostMapping
    public ResponseEntity<ApiResponse<OrderResponse>> createOrder(
            @Valid @RequestBody OrderRequest orderRequest,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        OrderResponse orderResponse = orderService.createOrder(orderRequest, userPrincipal.getId());
        return ResponseEntity.ok(ApiResponse.success("Order placed successfully!", orderResponse));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<OrderResponse>>> getOrders(
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        boolean isAdmin = userPrincipal.getAuthorities().stream()
                .anyMatch(auth -> auth.getAuthority().equals("ROLE_ADMIN"));

        if (isAdmin) {
            return ResponseEntity.ok(ApiResponse.success(orderService.getAllOrders()));
        } else {
            return ResponseEntity.ok(ApiResponse.success(orderService.getOrdersByUser(userPrincipal.getId())));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<OrderResponse>> getOrderById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        OrderResponse orderResponse = orderService.getOrderById(id);
        boolean isAdmin = userPrincipal.getAuthorities().stream()
                .anyMatch(auth -> auth.getAuthority().equals("ROLE_ADMIN"));

        if (!isAdmin && !orderResponse.getUserId().equals(userPrincipal.getId())) {
            throw new BadRequestException("You are not authorized to view this order.");
        }

        return ResponseEntity.ok(ApiResponse.success(orderResponse));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<OrderResponse>> updateOrderStatus(
            @PathVariable Long id,
            @RequestParam String status) {
        OrderResponse updatedOrder = orderService.updateOrderStatus(id, status);
        return ResponseEntity.ok(ApiResponse.success("Order status updated successfully", updatedOrder));
    }
}
