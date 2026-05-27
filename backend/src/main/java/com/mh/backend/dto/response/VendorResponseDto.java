package com.mh.backend.dto.response;

import lombok.Data;
import lombok.Getter;

@Data
@Getter
public class VendorResponseDto {

    private Long id;
    private String shopName;
    private String gstNumber;
    private String businessAddress;
    private String status;
}
