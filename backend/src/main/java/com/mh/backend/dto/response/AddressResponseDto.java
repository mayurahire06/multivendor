package com.mh.backend.dto.response;

import lombok.Data;

@Data
public class AddressResponseDto {
    private Long id;
    private String fullName;
    private String addressLine1;
    private String addressLine2;
    private String city;
    private String state;
    private String pincode;
    private String country;
    private String phone;
    private String addressType;
    private Boolean isDefault;
}
