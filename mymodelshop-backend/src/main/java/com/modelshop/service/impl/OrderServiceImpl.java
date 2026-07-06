package com.modelshop.service.impl;

import com.modelshop.dto.request.OrderRequest;
import com.modelshop.dto.response.OrderResponse;
import com.modelshop.entity.Order;
import com.modelshop.entity.OrderDetail;
import com.modelshop.entity.Product;
import com.modelshop.entity.User;
import com.modelshop.exception.BadRequestException;
import com.modelshop.exception.ResourceNotFoundException;
import com.modelshop.repository.OrderRepository;
import com.modelshop.repository.ProductRepository;
import com.modelshop.repository.UserRepository;
import com.modelshop.repository.VoucherRepository;
import com.modelshop.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class OrderServiceImpl implements OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private VoucherRepository voucherRepository;

    @Override
    @Transactional
    public OrderResponse createOrder(OrderRequest orderRequest, Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        Order order = Order.builder()
                .user(user)
                .orderDate(LocalDateTime.now())
                .fullName(orderRequest.getFullName())
                .phone(orderRequest.getPhone())
                .address(orderRequest.getAddress())
                .status("PENDING")
                .note(orderRequest.getNote())
                .build();

        double totalPrice = 0.0;
        List<OrderDetail> details = new ArrayList<>();

        for (OrderRequest.OrderDetailRequest item : orderRequest.getItems()) {
            Product product = productRepository.findById(item.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + item.getProductId()));

            if (product.getStock() < item.getQuantity()) {
                throw new BadRequestException("Product '" + product.getName() + "' is out of stock or does not have enough quantity. Available stock: " + product.getStock());
            }

            // Deduct stock
            product.setStock(product.getStock() - item.getQuantity());
            productRepository.save(product);

            double itemPrice = product.getPrice();
            if (product.getDiscountPercent() != null && product.getDiscountPercent() > 0) {
                itemPrice = Math.round(itemPrice * (1.0 - product.getDiscountPercent() / 100.0));
            }

            OrderDetail detail = OrderDetail.builder()
                    .order(order)
                    .product(product)
                    .price(itemPrice)
                    .quantity(item.getQuantity())
                    .build();
            details.add(detail);
            totalPrice += itemPrice * item.getQuantity();
        }

        // Apply voucher discount if promoCode is provided
        if (orderRequest.getPromoCode() != null && !orderRequest.getPromoCode().trim().isEmpty()) {
            com.modelshop.entity.Voucher voucher = voucherRepository.findByCode(orderRequest.getPromoCode().toUpperCase().trim()).orElse(null);
            if (voucher != null && voucher.getActive() && LocalDateTime.now().isBefore(voucher.getExpiryDate())) {
                if (totalPrice >= voucher.getMinOrderAmount()) {
                    if ("PERCENT".equalsIgnoreCase(voucher.getDiscountType())) {
                        totalPrice = Math.max(0.0, totalPrice - (totalPrice * (voucher.getDiscountAmount() / 100.0)));
                    } else {
                        totalPrice = Math.max(0.0, totalPrice - voucher.getDiscountAmount());
                    }
                }
            }
        }

        // Add shipping fee
        if (totalPrice > 0) {
            totalPrice += 30000.0; // DEFAULT_SHIPPING_FEE is 30,000 đ
        }

        order.setOrderDetails(details);
        order.setTotalPrice(totalPrice);

        Order savedOrder = orderRepository.save(order);
        return mapToResponse(savedOrder);
    }

    @Override
    public List<OrderResponse> getOrdersByUser(Long userId) {
        return orderRepository.findByUserIdOrderByOrderDateDesc(userId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<OrderResponse> getAllOrders() {
        return orderRepository.findAllByOrderByOrderDateDesc().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public OrderResponse getOrderById(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));
        return mapToResponse(order);
    }

    @Override
    @Transactional
    public OrderResponse updateOrderStatus(Long orderId, String status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));
        
        // Basic validation of order status transition
        String upperStatus = status.toUpperCase();
        if (!upperStatus.equals("PENDING") && !upperStatus.equals("CONFIRMED") && 
            !upperStatus.equals("SHIPPED") && !upperStatus.equals("DELIVERED") && 
            !upperStatus.equals("CANCELLED")) {
            throw new BadRequestException("Invalid order status: " + status);
        }
        
        // If order is cancelled, return the product stocks back
        if (upperStatus.equals("CANCELLED") && !order.getStatus().equals("CANCELLED")) {
            for (OrderDetail detail : order.getOrderDetails()) {
                Product product = detail.getProduct();
                product.setStock(product.getStock() + detail.getQuantity());
                productRepository.save(product);
            }
        }

        order.setStatus(upperStatus);
        Order updatedOrder = orderRepository.save(order);
        return mapToResponse(updatedOrder);
    }

    private OrderResponse mapToResponse(Order order) {
        List<OrderResponse.OrderDetailResponse> detailResponses = order.getOrderDetails().stream()
                .map(detail -> OrderResponse.OrderDetailResponse.builder()
                        .id(detail.getId())
                        .productId(detail.getProduct().getId())
                        .productName(detail.getProduct().getName())
                        .productImageUrl(detail.getProduct().getImageUrl())
                        .price(detail.getPrice())
                        .quantity(detail.getQuantity())
                        .build())
                .collect(Collectors.toList());

        return OrderResponse.builder()
                .id(order.getId())
                .userId(order.getUser() != null ? order.getUser().getId() : null)
                .username(order.getUser() != null ? order.getUser().getUsername() : null)
                .orderDate(order.getOrderDate())
                .fullName(order.getFullName())
                .phone(order.getPhone())
                .address(order.getAddress())
                .totalPrice(order.getTotalPrice())
                .status(order.getStatus())
                .note(order.getNote())
                .orderDetails(detailResponses)
                .build();
    }
}
