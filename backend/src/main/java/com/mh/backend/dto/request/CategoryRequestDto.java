package com.mh.backend.dto.request;

import lombok.Data;

@Data
public class CategoryRequestDto {

    private String name;   // must match Category.name for ModelMapper to work
}
