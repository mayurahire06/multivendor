package com.mh.backend.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import com.mh.backend.model.enums.VendorStatus;
import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "vendors")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Vendor extends BaseEntity {

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false) //make it unique later
    private User user;

    @Column(name = "shop_name", nullable = false)
    private String shopName;

    @Column //columnDefinition = "TEXT" removed from here
    private String description;

    @Column(name = "gst_number", nullable = false) //make it unique later
    private String gstNumber;

    @Column(name = "business_address") //columnDefinition = "TEXT" removed from here
    private String businessAddress;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private VendorStatus vendorStatus = VendorStatus.PENDING;

    @com.fasterxml.jackson.annotation.JsonIgnore
    @OneToMany(mappedBy = "vendor", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Product> productList = new ArrayList<>();


}