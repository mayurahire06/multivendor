package com.mh.backend.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class VendorSignUpRequestDto {

    @NotBlank(message = "First name is required")
    private String firstName;

    @NotBlank(message = "Last name is required")
    private String lastName;

    // @Email alone allows null/blank — @NotBlank ensures the field is actually provided
    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "Password is required")
    private String password;

    private String phone;

    @NotBlank(message = "Shop name is required")
    private String shopName;

    @NotBlank(message = "GST number is required")
    private String gstNumber;

    private String businessAddress;
    private String description;
}