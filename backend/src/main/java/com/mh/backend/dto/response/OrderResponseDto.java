package com.mh.backend.dto.response;

import com.mh.backend.model.enums.PaymentStatus;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

// Response
@Data
public class OrderResponseDto {
    private Long orderId;
    private String status;
    private PaymentStatus paymentStatus;
    private BigDecimal totalAmount;
    private String paymentMethod;
    private String razorpayOrderId;
    private String razorpayPaymentId;
    private LocalDateTime createdAt;
    private AddressDto shippingAddress;
    private List<OrderItemDto> items;

    @Data
    public static class AddressDto {
        private String fullName;
        private String addressLine1;
        private String addressLine2;
        private String city;
        private String state;
        private String pincode;
        private String phone;
    }

    @Data
    public static class OrderItemDto {
        private Long orderItemId;
        private Long productId;
        private String productName;
        private String imageUrl;
        private Integer quantity;
        private BigDecimal priceAtPurchase;
        private BigDecimal subtotal;
        private Long vendorId;
        private String vendorShopName;  // from vendor's Vendor profile
    }
}
