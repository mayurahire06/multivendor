package com.mh.backend.dto.request;

import lombok.Data;

// Request
@Data
public class PlaceOrderRequestDto {
    private Long shippingAddressId;   // user selects saved address
    private AddressRequestDto shippingAddress; // user enters a new address at checkout
    private String paymentMethod;     // "COD" or "ONLINE"
    private String razorpayOrderId;
    private String razorpayPaymentId;
    private String razorpaySignature;
}
