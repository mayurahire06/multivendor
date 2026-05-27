package com.mh.backend.general;

import com.mh.backend.dto.request.LoginRequestDto;
import com.mh.backend.dto.request.VendorSignUpRequestDto;
import com.mh.backend.dto.response.TokenResponseDto;
import com.mh.backend.dto.response.SignUpResponseDto;
import com.mh.backend.model.User;
import com.mh.backend.model.Vendor;
import com.mh.backend.model.enums.Role;
import com.mh.backend.model.enums.VendorStatus;
import com.mh.backend.repository.UserRepository;
import com.mh.backend.repository.VendorRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;


@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final UserService userService;
    private final ModelMapper modelMapper;
    private final PasswordEncoder passwordEncoder;
    private final VendorRepository vendorRepository;

    public TokenResponseDto login(LoginRequestDto dto) {

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(dto.getEmail(), dto.getPassword())
        );

        User user = (User) authentication.getPrincipal();

        // Vendor status gate
        if (user.hasRole(Role.VENDOR)) {
            Vendor vendor = vendorRepository.findByUser(user)
                    .orElseThrow(() -> new BadCredentialsException("Vendor profile not found"));

            if (vendor.getVendorStatus() == VendorStatus.PENDING)
                throw new AccessDeniedException("Your vendor account is pending admin approval");

            if (vendor.getVendorStatus() == VendorStatus.REJECTED)
                throw new AccessDeniedException("Your vendor application has been rejected");
        }

        String accessToken = jwtService.generateAccessToken(user);
        String refreshToken = jwtService.generateRefreshToken(user);

        // Extract role names as List<String>
        List<String> roles = user.getRoles()
                .stream()
                .map(Role::name)   // or role.getName() depending on your Role type
                .toList();

        return new TokenResponseDto(
                user.getId(),
                accessToken,
                refreshToken,
                user.getFirstName(),   // ← from User entity
                user.getEmail(),
                roles
        );
    }

    //customer and vendor both have different signup apis and methods
    @Transactional
    public SignUpResponseDto vendorSignUp(VendorSignUpRequestDto dto) {

        if (userRepository.findByEmail(dto.getEmail()).isPresent()) {
            throw new RuntimeException("Email already registered!!!");
        }

        User user = new User();
        user.setFirstName(dto.getFirstName());
        user.setLastName(dto.getLastName());
        user.setEmail(dto.getEmail());
        user.setPhone(dto.getPhone());
        user.setPassword(passwordEncoder.encode(dto.getPassword()));
        user.addRole(Role.CUSTOMER); //later on it will be changed to VENDOR by ADMIN
        User savedUser = userRepository.save(user); //basic info store in User Table

        Vendor vendor = new Vendor();
        vendor.setUser(savedUser);
        vendor.setShopName(dto.getShopName());
        vendor.setGstNumber(dto.getGstNumber());
        vendor.setBusinessAddress(dto.getBusinessAddress());
        vendor.setDescription(dto.getDescription());
        vendorRepository.save(vendor);

        SignUpResponseDto response = new SignUpResponseDto();
        response.setId(savedUser.getId());
        response.setFirstName(savedUser.getFirstName());
        response.setLastName(savedUser.getLastName());
        response.setEmail(savedUser.getEmail());
        response.setPhone(savedUser.getPhone());
        response.setActive(savedUser.isActive());
        response.setRoles(
                savedUser.getRoles()
        );

        return response;
    }

    //it will be stored at user's end when the user logins
    public TokenResponseDto refreshToken(String refreshToken) {
        Long userId = jwtService.getUserIdFromToken(refreshToken);
        User user = userService.getUserById(userId);

        String accessToken = jwtService.generateAccessToken(user);

        List<String> roles = user.getRoles()
                .stream()
                .map(Role::name)        // or Role::toAuthority if you added the helper
                .toList();

        return new TokenResponseDto(
                user.getId(),
                accessToken,
                refreshToken,           // reuse the same refresh token
                user.getFirstName(),
                user.getEmail(),
                roles
        );
    }
}
