package com.mh.backend.dto.response;

import lombok.Data;
import java.util.List;
import java.math.BigDecimal;

// Response
@Data
public class CartResponseDto {
    private Long cartId;
    private List<CartItemDto> items;
    private BigDecimal totalAmount;  // uses your getTotalAmount() method
    private Integer totalItems;

    @Data
    public static class CartItemDto {
        private Long cartItemId;
        private Long productId;
        private String productName;
        private String imageUrl;
        private BigDecimal price;       // priceAtAddition
        private Integer quantity;
        private BigDecimal subtotal;    // price × quantity
    }
}

//      Cart response
//{
//        "cartId": 1,
//        "totalItems": 2,
//        "totalAmount": 1398.00,
//        "items": [
//        {
//        "cartItemId": 1,
//        "productId": 9,
//        "productName": "Professional Espresso Machine",
//        "imageUrl": "https://images.unsplash.com/...",
//        "price": 699.00,
//        "quantity": 2,
//        "subtotal": 1398.00
//        }
//        ]
//}