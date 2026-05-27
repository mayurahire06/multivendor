package com.mh.backend.repository;

import com.mh.backend.model.User;
//import com.mh.backend.model.enums.VendorStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.data.jpa.repository.JpaRepository;
import com.mh.backend.model.Vendor;

import java.util.Optional;


public interface VendorRepository extends JpaRepository<Vendor, Long> {
    Optional<Vendor> findByUser(User user);

    boolean existsByGstNumber(@NotBlank @Size(min = 15, max = 15) String gstNumber);

    boolean existsByUser(User currentUser);

    Optional<Vendor> findByUserId(Long vendorId);

//    Arrays findByStatus(VendorStatus vendorStatus); //might get error due to changed field name
}
