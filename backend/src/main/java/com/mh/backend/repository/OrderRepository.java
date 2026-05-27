package com.mh.backend.repository;

import com.mh.backend.model.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findAllByOrderByCreatedAtDesc();

    List<Order> findByCustomerIdOrderByCreatedAtDesc(Long customerId);

    // Vendor sees only their items
    @Query("SELECT DISTINCT o FROM Order o JOIN o.orderItems oi WHERE oi.vendorId = :vendorId ORDER BY o.createdAt DESC")
    List<Order> findOrdersByVendorId(@Param("vendorId") Long vendorId);
}
