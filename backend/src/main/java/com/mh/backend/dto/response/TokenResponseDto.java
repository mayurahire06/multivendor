package com.mh.backend.dto.response;

import com.mh.backend.model.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.List;

@Data
@AllArgsConstructor
public class TokenResponseDto {
    private Long id;
    private String accessToken;
    private String refreshToken;
    private String firstName;        // ← add
    private String email;            // ← add
    private List<String> roles;      // ← add
}
