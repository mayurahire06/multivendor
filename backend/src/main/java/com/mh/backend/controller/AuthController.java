package com.mh.backend.controller;

import com.mh.backend.dto.request.LoginRequestDto;
import com.mh.backend.dto.request.SignUpRequestDto;
import com.mh.backend.dto.request.VendorSignUpRequestDto;
import com.mh.backend.dto.response.AuthResponseDto;
import com.mh.backend.dto.response.TokenResponseDto;
import com.mh.backend.dto.response.SignUpResponseDto;
import com.mh.backend.general.AuthService;
import com.mh.backend.general.JwtService;
import com.mh.backend.general.TokenBlacklistService;
import com.mh.backend.general.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Arrays;
import java.util.Date;

@Slf4j
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "User registration and login APIs")
public class AuthController {

    private final AuthService authService;
    private final UserService userService;
    private final TokenBlacklistService tokenBlacklistService;
    private final JwtService jwtService;

    @Value("${deploy.env:development}")
    private String deployEnv;

    @Operation(summary = "Register new customer")
    @PostMapping("/signup")
    public ResponseEntity<SignUpResponseDto> signUp(@RequestBody @Valid SignUpRequestDto signUpRequestDto) {
        log.info("Registration attempt for email: {}", maskEmail(signUpRequestDto.getEmail()));

        SignUpResponseDto savedUser = userService.signUp(signUpRequestDto);

        log.info("User registered successfully with id: {}", savedUser.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(savedUser);
    }

    @PostMapping("/vendor/signup")
    public ResponseEntity<SignUpResponseDto> vendorSignUp(@RequestBody @Valid VendorSignUpRequestDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.vendorSignUp(dto));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponseDto> login(@RequestBody @Valid LoginRequestDto loginRequestDto,
                                                 HttpServletResponse response) {

        log.info("Login attempt for email: {}", maskEmail(loginRequestDto.getEmail()));

        TokenResponseDto tokenResponseDto = authService.login(loginRequestDto);

        // Refresh token → HttpOnly cookie
        response.addCookie(createSecureRefreshCookie(tokenResponseDto.getRefreshToken()));

        // Access token + user info → response body
        AuthResponseDto authResponse = new AuthResponseDto(
                tokenResponseDto.getId(),
                tokenResponseDto.getAccessToken(),
                tokenResponseDto.getFirstName(),
                tokenResponseDto.getEmail(),
                tokenResponseDto.getRoles()
        );



        return ResponseEntity.ok(authResponse);
    }

    @PostMapping("/logout")
    public ResponseEntity<String> logout(
            @RequestHeader("Authorization") String authHeader,
            HttpServletRequest request,
            HttpServletResponse response) {

        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);

            // Blacklist the token so it can't be reused
            Date expiration = jwtService.extractExpiration(token);
            tokenBlacklistService.blacklistToken(token, expiration);
        }

        // Clear the security context
        SecurityContextHolder.clearContext();

        return ResponseEntity.ok("Logged out successfully");
    }

    @Operation(summary = "Refresh access token")
    @GetMapping("/refresh") //method name changed from Post to Get
    public ResponseEntity<TokenResponseDto> refresh(HttpServletRequest request) {
        String refreshToken = extractRefreshToken(request);

        TokenResponseDto response = authService.refreshToken(refreshToken);
        log.info("*********from /refresh method*********");
        return ResponseEntity.ok(response);
    }

    // ====================== HELPER METHODS ======================

    private Cookie createSecureRefreshCookie(String refreshToken) {
        Cookie cookie = new Cookie("refreshToken", refreshToken);
        cookie.setHttpOnly(true);
        cookie.setSecure("production".equalsIgnoreCase(deployEnv));
        cookie.setPath("/"); //Cookie available for entire website.
        cookie.setMaxAge(7 * 24 * 60 * 60);        // Cookie expires after 7 days
        cookie.setAttribute("SameSite", "Strict"); //Helps prevent CSRF attacks.
        return cookie;
    }

    private String extractRefreshToken(HttpServletRequest request) {
        if (request.getCookies() == null) {
            throw new BadCredentialsException("Refresh token not found");
        }

        return Arrays.stream(request.getCookies())
                .filter(c -> "refreshToken".equals(c.getName()) && c.getValue() != null)
                .findFirst()
                .map(Cookie::getValue)
                .orElseThrow(() -> new BadCredentialsException("Refresh token not found"));
    }

    private String maskEmail(String email) {
        if (email == null || !email.contains("@")) return "[hidden]";
        String[] parts = email.split("@");
        return parts[0].length() > 4
                ? parts[0].substring(0, 4) + "****@" + parts[1]
                : "****@" + parts[1];
    }
}
