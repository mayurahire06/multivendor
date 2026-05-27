package com.mh.backend.controller;

import com.mh.backend.dto.request.AddressRequestDto;
import com.mh.backend.dto.response.AddressResponseDto;
import com.mh.backend.model.Address;
import com.mh.backend.model.User;
import com.mh.backend.repository.AddressRepository;
import com.mh.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/addresses")
@RequiredArgsConstructor
public class AddressController {

    private final AddressRepository addressRepository;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<List<AddressResponseDto>> getMyAddresses(
            @AuthenticationPrincipal UserDetails userDetails) {
        User user = getCurrentUser(userDetails);

        List<AddressResponseDto> addresses = addressRepository.findByUserId(user.getId())
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());

        return ResponseEntity.ok(addresses);
    }

    @PostMapping
    public ResponseEntity<AddressResponseDto> createAddress(
            @RequestBody AddressRequestDto request,
            @AuthenticationPrincipal UserDetails userDetails) {
        User user = getCurrentUser(userDetails);

        Address address = new Address();
        address.setUser(user);
        address.setFullName(requireText(request.getFullName(), "Full name is required"));
        address.setPhone(requireText(request.getPhone(), "Phone is required"));
        address.setAddressLine1(requireText(request.getAddressLine1(), "Address line 1 is required"));
        address.setAddressLine2(trimToNull(request.getAddressLine2()));
        address.setCity(requireText(request.getCity(), "City is required"));
        address.setState(requireText(request.getState(), "State is required"));
        address.setPincode(requireText(request.getPincode(), "Pincode is required"));
        address.setAddressType(trimToNull(request.getAddressType()));
        address.setCountry("India");
        address.setIsOrderAddress(false);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(mapToDto(addressRepository.save(address)));
    }

    private User getCurrentUser(UserDetails userDetails) {
        return userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private AddressResponseDto mapToDto(Address address) {
        AddressResponseDto dto = new AddressResponseDto();
        dto.setId(address.getId());
        dto.setFullName(address.getFullName());
        dto.setAddressLine1(address.getAddressLine1());
        dto.setAddressLine2(address.getAddressLine2());
        dto.setCity(address.getCity());
        dto.setState(address.getState());
        dto.setPincode(address.getPincode());
        dto.setCountry(address.getCountry());
        dto.setPhone(address.getPhone());
        dto.setAddressType(address.getAddressType());
        dto.setIsDefault(address.getIsDefault());
        return dto;
    }

    private String requireText(String value, String message) {
        if (value == null || value.trim().isEmpty()) {
            throw new RuntimeException(message);
        }
        return value.trim();
    }

    private String trimToNull(String value) {
        if (value == null || value.trim().isEmpty()) {
            return null;
        }
        return value.trim();
    }
}
