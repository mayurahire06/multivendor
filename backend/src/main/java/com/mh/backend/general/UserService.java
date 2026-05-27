package com.mh.backend.general;

import com.mh.backend.dto.response.SignUpResponseDto;
import com.mh.backend.dto.request.SignUpRequestDto;
import com.mh.backend.exception.ResourceNotFoundException;
import com.mh.backend.model.User;
import com.mh.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)   // All methods are read-only by default
public class UserService implements UserDetailsService {

    private final UserRepository userRepository;
    private final ModelMapper modelMapper;
    private final PasswordEncoder passwordEncoder;

    /**
     * Loads user by email for Spring Security.
     */
    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        return userRepository.findByEmail(username)
                .orElseThrow(() -> new BadCredentialsException("User not found with email: " + username));
    }

    /**
     * Find user by ID
     */
    public User getUserById(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
    }

    /**
     * Find user by email - returns null if not found
     */
    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email).orElse(null);
    }

    /**
     * Register a new customer (default role = CUSTOMER)
     */
    //this method is currently using
    @Transactional   // Write operation → overrides readOnly=true
    public SignUpResponseDto signUp(SignUpRequestDto dto) {
        // Check for existing user
        if (userRepository.findByEmail(dto.getEmail()).isPresent()) {
            log.warn("Registration failed - email already exists: {}", maskEmail(dto.getEmail()));
            throw new BadCredentialsException("User with email already exists: " + dto.getEmail());
        }

        // Create user → constructor sets default CUSTOMER role + active = true
        User user = new User();
        modelMapper.map(dto, user);

        // Set password and audit fields
        user.setPassword(passwordEncoder.encode(dto.getPassword()));
        user.setCreatedAt(LocalDateTime.now());

        User savedUser = userRepository.save(user);

        log.info("New user registered successfully: ID={}, Email={}",
                savedUser.getId(), maskEmail(savedUser.getEmail()));

        return modelMapper.map(savedUser, SignUpResponseDto.class);
    }


    // ====================== PRIVATE HELPER METHODS ======================
    /**
     * Masks email for secure logging
     */
    private String maskEmail(String email) {
        if (email == null || !email.contains("@")) {
            return "[hidden]";
        }
        String[] parts = email.split("@");
        String local = parts[0];
        return local.length() > 4
                ? local.substring(0, 4) + "****@" + parts[1]
                : "****@" + parts[1];
    }
}