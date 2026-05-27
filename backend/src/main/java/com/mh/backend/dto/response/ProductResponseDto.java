package com.mh.backend.dto.response;

import com.mh.backend.model.enums.VendorStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor

public class ProductResponseDto {

    private Long id;
    private String name;
    private String description;
    private BigDecimal price;
    private Integer stock;
    private String status;
    private String imageUrl;
    private Boolean isActive;
    private Integer sales;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;


    //out product reponse contains too many fields
    // Only safe category fields
    private CategoryDto category;

    // Only safe vendor fields
    private VendorDto vendor;

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class CategoryDto {
        private Long id;
        private String name;
    }

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class VendorDto {
        private Long id;
        private String shopName;
        private String businessAddress;
        private String gstNumber;
        private VendorStatus vendorStatus;
        // ❌ NO user, NO password, NO roles, NO authorities
    }
}