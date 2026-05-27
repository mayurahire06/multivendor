package com.mh.backend.service.impl;

import com.mh.backend.dto.request.CartRequestDto;
import com.mh.backend.dto.response.CartResponseDto;
import com.mh.backend.model.Cart;
import com.mh.backend.model.CartItem;
import com.mh.backend.model.Product;
import com.mh.backend.model.User;
import com.mh.backend.repository.CartItemRepository;
import com.mh.backend.repository.CartRepository;
import com.mh.backend.repository.ProductRepository;
import com.mh.backend.repository.UserRepository;
import com.mh.backend.service.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import org.springframework.transaction.annotation.Transactional;  // ✅ has readOnly

@Service
@RequiredArgsConstructor
@Transactional
public class CartServiceImpl implements CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    // ─── Add To Cart ───────────────────────────────────────────
    public CartResponseDto addToCart(CartRequestDto request, String email) {

        // 1. Get user
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // 2. Get product
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new RuntimeException("Product not found"));

        // 3. Check stock
        if (product.getStock() < request.getQuantity()) {
            throw new RuntimeException("Only " + product.getStock() + " items left in stock");
        }

        // 4. Get existing cart OR create new one
        Cart cart = cartRepository.findByUserId(user.getId())
                .orElseGet(() -> {
                    Cart newCart = new Cart();
                    newCart.setUser(user);
                    return cartRepository.save(newCart);
                });

        // 5. Check if product already exists in cart
        Optional<CartItem> existingItem = cartItemRepository
                .findByCartIdAndProductId(cart.getId(), product.getId());

        if (existingItem.isPresent()) {
            // ✅ Already in cart → just increase quantity
            CartItem item = existingItem.get();
            item.setQuantity(item.getQuantity() + request.getQuantity());
        } else {
            // ✅ New item → create CartItem using your entity
            CartItem newItem = new CartItem();
            newItem.setCart(cart);
            newItem.setProduct(product);
            newItem.setQuantity(request.getQuantity());
            newItem.setPriceAtAddition(product.getPrice()); // snapshot price ✅
            cart.addItem(newItem);                          // using your helper method
        }

        Cart savedCart = cartRepository.save(cart);
        return mapToDto(savedCart);
    }

    // ─── Get Cart ───────────────────────────────────────────────
    @Transactional(readOnly = true)
    public CartResponseDto getCart(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Optional<Cart> cartOpt = cartRepository.findByUserId(user.getId());

        // If no cart exists yet, return an empty response instead of throwing
        if (cartOpt.isEmpty()) {
            CartResponseDto emptyDto = new CartResponseDto();
            emptyDto.setCartId(null);
            emptyDto.setTotalAmount(BigDecimal.ZERO);
            emptyDto.setTotalItems(0);
            emptyDto.setItems(List.of());
            return emptyDto;
        }

        return mapToDto(cartOpt.get());
    }

    // ─── Update Quantity ────────────────────────────────────────
    public CartResponseDto updateQuantity(Long cartItemId, Integer quantity, String email) {
        CartItem item = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new RuntimeException("Cart item not found"));

        if (quantity <= 0) {
            // quantity 0 or less → remove item
            cartItemRepository.delete(item);
        } else {
            if (item.getProduct().getStock() < quantity) {
                throw new RuntimeException("Only " + item.getProduct().getStock() + " items in stock");
            }
            item.setQuantity(quantity);
        }

        Cart cart = cartRepository.findByUserId(
                        userRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("User not found")).getId())
                .orElseThrow(() -> new RuntimeException("Cart not found"));

        return mapToDto(cart);
    }

    // ─── Remove Item ────────────────────────────────────────────
    public CartResponseDto removeItem(Long cartItemId, String email) {
        CartItem item = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new RuntimeException("Cart item not found"));

        Cart cart = item.getCart();
        cart.getCartItems().remove(item);    // orphanRemoval = true handles DB delete ✅
        cartRepository.save(cart);

        return mapToDto(cart);
    }

    // ─── Clear Cart (used after order placed) ───────────────────
    public void clearCart(Long userId) {
        Cart cart = cartRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Cart not found"));

        cart.getCartItems().clear();         // orphanRemoval = true deletes all items ✅
        cartRepository.save(cart);
    }

    // ─── Mapper ─────────────────────────────────────────────────
    private CartResponseDto mapToDto(Cart cart) {
        CartResponseDto dto = new CartResponseDto();
        dto.setCartId(cart.getId());
        dto.setTotalAmount(cart.getTotalAmount());   // using your getTotalAmount() ✅
        dto.setTotalItems(cart.getCartItems().size());

        List<CartResponseDto.CartItemDto> itemDtos = cart.getCartItems().stream()
                .map(item -> {
                    CartResponseDto.CartItemDto itemDto = new CartResponseDto.CartItemDto();
                    itemDto.setCartItemId(item.getId());
                    itemDto.setProductId(item.getProduct().getId());
                    itemDto.setProductName(item.getProduct().getName());
                    itemDto.setImageUrl(item.getProduct().getImageUrl());
                    itemDto.setPrice(item.getPriceAtAddition());
                    itemDto.setQuantity(item.getQuantity());
                    itemDto.setSubtotal(                         // price × quantity ✅
                            item.getPriceAtAddition()
                                    .multiply(BigDecimal.valueOf(item.getQuantity())));
                    return itemDto;
                })
                .collect(Collectors.toList());

        dto.setItems(itemDtos);
        return dto;
    }
}