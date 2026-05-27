package com.mh.backend.model;

import com.mh.backend.model.enums.Role;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.Collections;
import java.util.HashSet;
import java.util.Set;
import java.util.stream.Collectors;

@Entity
@Table(name = "users")
@Getter
@Setter
@Builder
@AllArgsConstructor
public class User extends BaseEntity implements UserDetails {

    private String firstName;
    private String lastName;

    @Column(nullable = false, unique = true)
    private String email;

    @com.fasterxml.jackson.annotation.JsonIgnore
    @Column(nullable = false)
    private String password;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "user_roles",
            joinColumns = @JoinColumn(name = "user_id"))
    @Enumerated(EnumType.STRING)
    @Column(name = "role", nullable = false)
    private Set<Role> roles = new HashSet<>();

    private String phone;

    @Column(name = "is_active", nullable = false)
    private Boolean active;

    // Relationships
    @com.fasterxml.jackson.annotation.JsonIgnore
    @OneToOne(mappedBy = "user", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Vendor vendor;

    // ==================== CONSTRUCTORS ====================

    /**
     * No-argument constructor required by JPA/Hibernate.
     * Always sets default values for critical fields.
     */
    public User() {
        this.roles = new HashSet<>();
        this.roles.add(Role.CUSTOMER);     // Every new user is a CUSTOMER by default
        this.active = Boolean.TRUE;        // Account is active by default
    }

    // ==================== HELPER METHODS ====================

    public void addRole(Role role) {
        if (role != null) {
            this.roles.add(role);
        }
    }

    public void removeRole(Role role) {
        // Never allow removing CUSTOMER role as it's the default
        if (role != null && !role.equals(Role.CUSTOMER)) {
            this.roles.remove(role);
        }
    }

    public boolean hasRole(Role role) {
        return this.roles.contains(role);
    }

    public boolean isAdmin() {
        return this.roles.contains(Role.ADMIN);
    }

    public boolean isVendor() {
        return this.roles.contains(Role.VENDOR);
    }

    /**
     * Safe method to check if user is active.
     * Handles null case gracefully (defensive programming).
     */
    public boolean isActive() {
        return Boolean.TRUE.equals(this.active);
    }

    // ==================== OVERRIDDEN GETTERS & SETTERS ====================

    /**
     * Return immutable set to prevent accidental modification from outside.
     */
    public Set<Role> getRoles() {
        return Collections.unmodifiableSet(roles);
    }

    public void setRoles(Set<Role> roles) {
        this.roles.clear();
        if (roles != null && !roles.isEmpty()) {
            this.roles.addAll(roles);
        } else {
            this.roles.add(Role.CUSTOMER); // Safety: always ensure at least CUSTOMER role
        }
    }

    /**
     * Defensive setter for active status
     */
    public void setActive(Boolean active) {
        this.active = (active != null) ? active : Boolean.TRUE;
    }

    // ==================== SPRING SECURITY METHODS ====================

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return roles.stream()
                .map(role -> new SimpleGrantedAuthority("ROLE_" + role.name()))
                .collect(Collectors.toList());
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return isActive();        // Use safe helper method instead of direct field access
    }

}