package com.mh.backend.service;

import com.mh.backend.dto.request.CartRequestDto;
import com.mh.backend.dto.response.CartResponseDto;

public interface CartService {


    CartResponseDto addToCart(CartRequestDto request, String username);

    CartResponseDto getCart(String username);

    CartResponseDto removeItem(Long cartItemId, String username);

    CartResponseDto updateQuantity(Long cartItemId, Integer quantity, String username);
}
