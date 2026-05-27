package com.mh.backend.model;

import com.mh.backend.model.enums.OrderStatus;
import com.mh.backend.model.enums.PaymentStatus;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Order extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    private User customer;

    @Enumerated(EnumType.STRING)
    @Column(name = "orderStatus", nullable = false)
    private OrderStatus orderStatus = OrderStatus.PENDING;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal totalAmount;

    // === Shipping Address (Separate Entity) ===
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "shipping_address_id")
    private Address shippingAddress;

    private String paymentMethod;

    private PaymentStatus paymentStatus = PaymentStatus.PENDING;

    private String razorpayOrderId;

    private String razorpayPaymentId;

    // One Order can have many items from different vendors
    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> orderItems = new ArrayList<>();

    // Optional: Helper method to get unique vendors in this order
    public List<User> getVendors() {
        return orderItems.stream()
                .map(OrderItem::getVendor)
                .distinct()
                .toList();
    }
}
