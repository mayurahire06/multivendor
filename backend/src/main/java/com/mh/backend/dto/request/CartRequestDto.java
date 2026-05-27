package com.mh.backend.dto.request;

import lombok.Data;

@Data
public class CartRequestDto {
    private Long productId;
    private Integer quantity;
}