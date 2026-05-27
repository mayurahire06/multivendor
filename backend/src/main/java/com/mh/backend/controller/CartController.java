package com.mh.backend.controller;

import com.mh.backend.dto.request.CartRequestDto;
import com.mh.backend.dto.response.CartResponseDto;
import com.mh.backend.service.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    // Add item to cart
    @PostMapping("/add")
    public ResponseEntity<CartResponseDto> addToCart(
            @RequestBody CartRequestDto request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(cartService.addToCart(request, userDetails.getUsername()));
    }

    // Get current user's cart
    @GetMapping
    public ResponseEntity<CartResponseDto> getCart(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(cartService.getCart(userDetails.getUsername()));
    }

    // quantity comes directly from @RequestParam — no DTO needed
    @PutMapping("/update/{cartItemId}")
    public ResponseEntity<CartResponseDto> updateQuantity(
            @PathVariable Long cartItemId,
            @RequestParam Integer quantity,              // ✅ directly from URL
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(
                cartService.updateQuantity(cartItemId, quantity, userDetails.getUsername())
        );
    }

    // Remove item
    @DeleteMapping("/remove/{cartItemId}")
    public ResponseEntity<CartResponseDto> removeItem(
            @PathVariable Long cartItemId,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(cartService.removeItem(cartItemId, userDetails.getUsername()));
    }
}