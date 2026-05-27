package com.mh.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.List;

@Data
@AllArgsConstructor
public class AuthResponseDto {
    private Long id;
    private String accessToken;
    private String firstName;
    private String email;
    private List<String> roles;  // List instead of String[]
}