package com.mh.backend.model;

// 6A. Cart.java

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "carts")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Cart extends BaseEntity {

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @OneToMany(mappedBy = "cart", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<CartItem> cartItems = new ArrayList<>();

    // FIXED Helper method
    public BigDecimal getTotalAmount() {
        if (cartItems == null || cartItems.isEmpty()) {
            return BigDecimal.ZERO;
        }

        return cartItems.stream()
                .map(item -> {
                    // Use priceAtAddition if available, otherwise fallback to current product price
                    BigDecimal price = (item.getPriceAtAddition() != null)
                            ? item.getPriceAtAddition()
                            : item.getProduct().getPrice();
                    return price.multiply(BigDecimal.valueOf(item.getQuantity()));
                })
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    // Optional helper methods
    public void addItem(CartItem item) {
        cartItems.add(item);
    }

    public boolean isEmpty() {
        return cartItems == null || cartItems.isEmpty();
    }
}