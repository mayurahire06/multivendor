package com.mh.backend.service;

import com.mh.backend.dto.request.PlaceOrderRequestDto;
import com.mh.backend.dto.response.OrderResponseDto;
import com.mh.backend.model.enums.OrderStatus;

import java.util.List;

public interface OrderService {
    List<OrderResponseDto> getAllOrders();

    List<OrderResponseDto> getMyOrders(String username);

    List<OrderResponseDto> getVendorOrders(String username);

    OrderResponseDto cancelOrder(Long orderId, String username);

    OrderResponseDto updateOrderStatus(Long orderId, OrderStatus status);

    OrderResponseDto placeOrder(PlaceOrderRequestDto request, String username);
}
