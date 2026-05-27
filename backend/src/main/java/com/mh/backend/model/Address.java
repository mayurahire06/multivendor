package com.mh.backend.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "addresses")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Address extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;                    // For saved user addresses (can be null for order-only addresses)

    @Column(nullable = false)
    private String fullName;              // Name of the receiver

    @Column(nullable = false, columnDefinition = "TEXT")
    private String addressLine1;

    private String addressLine2;

    @Column(nullable = false)
    private String city;

    @Column(nullable = false)
    private String state;

    @Column(nullable = false, length = 10)
    private String pincode;

    @Column(nullable = false)
    private String country = "India";

    @Column(nullable = false)
    private String phone;

    @Column(length = 20)
    private String addressType;           // HOME, WORK, OFFICE, OTHER

    private Boolean isDefault = false;

    // Flag to indicate if this address was used only for an order (snapshot)
    private Boolean isOrderAddress = false;
}