package com.mh.backend.model;

// 5. Product.java

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
@Entity
@Table(name = "products")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Product extends BaseEntity {

    @Column(nullable = false)
    private String name;

    @Lob //👉 Earlier problem: Hibernate was running ALTER TABLE every time
    private String description;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Column(nullable = false)
    private Integer stock;

    @Column(nullable = false)
    private String status;

    @Column(nullable = false)
    private Integer sales = 0;

    private String imageUrl;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(
            name = "vendor_id",
            nullable = false
    )
    private Vendor vendor;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    @Column(nullable = false)
    private Boolean isActive = true;

    @PrePersist
    protected void onCreate() {
        if (sales == null) sales = 0;
        if (isActive == null) isActive = true;
        updateStatus();
    }

    @PreUpdate
    protected void onUpdate() {
        updateStatus();
    }

    public void updateStatus() {
        if (stock == null || stock <= 0) {
            status = "Out of Stock";
        } else if (stock < 10) {
            status = "Low Stock";
        } else {
            status = "Active";
        }
    }
}