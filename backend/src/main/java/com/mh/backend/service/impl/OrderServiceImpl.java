package com.mh.backend.service.impl;

import com.mh.backend.dto.request.PlaceOrderRequestDto;
import com.mh.backend.dto.request.AddressRequestDto;
import com.mh.backend.dto.response.OrderResponseDto;
import com.mh.backend.exception.InsufficientStockException;
import com.mh.backend.model.*;
import com.mh.backend.model.enums.OrderStatus;
import com.mh.backend.model.enums.PaymentStatus;
import com.mh.backend.repository.*;
import com.mh.backend.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final AddressRepository addressRepository;
    private final VendorRepository vendorRepository;
    private final CartServiceImpl cartService;

    // ─── Place Order ────────────────────────────────────────────
    @Transactional
    public OrderResponseDto placeOrder(PlaceOrderRequestDto request, String email) throws RuntimeException {

        // 1. Get customer
        User customer = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // 2. Get cart
        Cart cart = cartRepository.findByUserId(customer.getId())
                .orElseThrow(() -> new RuntimeException("Cart not found"));

        if (cart.isEmpty()) {
            throw new RuntimeException("Cannot place order with empty cart");
        }

        // 3. Get or create shipping address
        Address shippingAddress = resolveShippingAddress(request, customer);

        // 4. Check stock for ALL items first
        for (CartItem cartItem : cart.getCartItems()) {
            Product product = cartItem.getProduct();
            if (product.getStock() < cartItem.getQuantity()) {
                throw new InsufficientStockException(
                        product.getName(),
                        product.getStock(),
                        cartItem.getQuantity()
                );
            }
        }

        // 5. Create Order
        Order order = new Order();
        order.setCustomer(customer);
        order.setShippingAddress(shippingAddress);
        order.setPaymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod() : "COD");
        order.setPaymentStatus(PaymentStatus.PENDING);
//        order.setStatus(OrderStatus.PENDING);
        BigDecimal subtotal = cart.getTotalAmount() != null ? cart.getTotalAmount() : BigDecimal.ZERO;
        BigDecimal gstAmount = subtotal.multiply(new BigDecimal("0.18"));
        order.setTotalAmount(subtotal.add(gstAmount).setScale(2, java.math.RoundingMode.HALF_UP));

        // 6. Create OrderItems — critical: set vendor per item ✅
        List<OrderItem> orderItems = new ArrayList<>();
        for (CartItem cartItem : cart.getCartItems()) {
            Product product = cartItem.getProduct();

            // Get vendor from product
            Vendor vendor = product.getVendor(); // product belongs to a vendor

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setProduct(product);
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setPriceAtPurchase(cartItem.getPriceAtAddition()); // snapshot ✅
            orderItem.setVendor(vendor.getUser()); // vendor's User reference ✅

            orderItems.add(orderItem);

            // 7. Reduce stock
            product.setStock(product.getStock() - cartItem.getQuantity());
            productRepository.save(product);
        }

        order.setOrderItems(orderItems);
        Order savedOrder = orderRepository.save(order);

        // 8. Clear cart ✅
        cartService.clearCart(customer.getId());

        return mapToDto(savedOrder);
    }

    private Address resolveShippingAddress(PlaceOrderRequestDto request, User customer) {
        if (request.getShippingAddressId() != null) {
            Address address = addressRepository.findById(request.getShippingAddressId())
                    .orElseThrow(() -> new RuntimeException("Address not found"));

            if (address.getUser() != null && !address.getUser().getId().equals(customer.getId())) {
                throw new RuntimeException("Address does not belong to current user");
            }

            return address;
        }

        if (request.getShippingAddress() == null) {
            throw new RuntimeException("Shipping address is required");
        }

        Address address = buildAddress(request.getShippingAddress(), customer);
        return addressRepository.save(address);
    }

    private Address buildAddress(AddressRequestDto request, User customer) {
        requireText(request.getFullName(), "Full name is required");
        requireText(request.getPhone(), "Phone is required");
        requireText(request.getAddressLine1(), "Address line 1 is required");
        requireText(request.getCity(), "City is required");
        requireText(request.getState(), "State is required");
        requireText(request.getPincode(), "Pincode is required");

        Address address = new Address();
        address.setUser(customer);
        address.setFullName(request.getFullName().trim());
        address.setPhone(request.getPhone().trim());
        address.setAddressLine1(request.getAddressLine1().trim());
        address.setAddressLine2(trimToNull(request.getAddressLine2()));
        address.setCity(request.getCity().trim());
        address.setState(request.getState().trim());
        address.setPincode(request.getPincode().trim());
        address.setAddressType(trimToNull(request.getAddressType()));
        address.setCountry("India");
        address.setIsOrderAddress(false);

        return address;
    }

    private void requireText(String value, String message) {
        if (value == null || value.trim().isEmpty()) {
            throw new RuntimeException(message);
        }
    }

    private String trimToNull(String value) {
        if (value == null || value.trim().isEmpty()) {
            return null;
        }
        return value.trim();
    }

    // ─── Get All Orders (Admin) ────────────────────────────────
    public List<OrderResponseDto> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    // ─── Get My Orders (Customer) ───────────────────────────────
    public List<OrderResponseDto> getMyOrders(String email) {
        User customer = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return orderRepository.findByCustomerIdOrderByCreatedAtDesc(customer.getId())
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    // ─── Get Vendor Orders ──────────────────────────────────────
    // Vendor sees only their own items across all orders
    public List<OrderResponseDto> getVendorOrders(String email) {
        User vendor = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Vendor not found"));

        return orderRepository.findOrdersByVendorId(vendor.getId())
                .stream()
                .map(order -> mapToDto(order, vendor.getId()))
                .collect(Collectors.toList());
    }

    // ─── Cancel Order ───────────────────────────────────────────
    @Transactional
    public OrderResponseDto cancelOrder(Long orderId, String email) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        if (!order.getOrderStatus().equals(OrderStatus.PENDING)) {
            throw new RuntimeException("Only PENDING orders can be cancelled");
        }

        // Restore stock
        for (OrderItem item : order.getOrderItems()) {
            Product product = item.getProduct();
            product.setStock(product.getStock() + item.getQuantity()); // ✅ restore
            productRepository.save(product);
        }

        order.setOrderStatus(OrderStatus.CANCELLED);
        return mapToDto(orderRepository.save(order));
    }

    // ─── Update Order Status (Vendor) ───────────────────────────
    @Transactional
    public OrderResponseDto updateOrderStatus(Long orderId, OrderStatus status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        order.setOrderStatus(status);
        return mapToDto(orderRepository.save(order));
    }

    // ─── Mapper ─────────────────────────────────────────────────
    private OrderResponseDto mapToDto(Order order) {
        return mapToDto(order, null);
    }

    private OrderResponseDto mapToDto(Order order, Long vendorIdFilter) {
        OrderResponseDto dto = new OrderResponseDto();
        dto.setOrderId(order.getId());
        dto.setStatus(order.getOrderStatus().name());
        dto.setPaymentStatus(order.getPaymentStatus());
        dto.setPaymentMethod(order.getPaymentMethod());
        dto.setRazorpayOrderId(order.getRazorpayOrderId());
        dto.setRazorpayPaymentId(order.getRazorpayPaymentId());
        dto.setCreatedAt(order.getCreatedAt());

        // Map address
        if (order.getShippingAddress() != null) {
            Address addr = order.getShippingAddress();
            if (addr == null) {
                throw new IllegalStateException(
                        "Shipping address is missing for order ID: " + order.getId()
                );
            }
            OrderResponseDto.AddressDto addressDto = new OrderResponseDto.AddressDto();
            addressDto.setFullName(addr.getFullName());
            addressDto.setAddressLine1(addr.getAddressLine1());
            addressDto.setAddressLine2(addr.getAddressLine2());
            addressDto.setCity(addr.getCity());
            addressDto.setState(addr.getState());
            addressDto.setPincode(addr.getPincode());
            addressDto.setPhone(addr.getPhone());
            dto.setShippingAddress(addressDto);
        }

        // Map order items
        List<OrderResponseDto.OrderItemDto> itemDtos = order.getOrderItems()
                .stream()
                .filter(item -> vendorIdFilter == null || item.getVendorId().equals(vendorIdFilter))
                .map(item -> {
                    OrderResponseDto.OrderItemDto itemDto = new OrderResponseDto.OrderItemDto();
                    itemDto.setOrderItemId(item.getId());
                    itemDto.setProductId(item.getProduct().getId());
                    itemDto.setProductName(item.getProduct().getName());
                    itemDto.setImageUrl(item.getProduct().getImageUrl());
                    itemDto.setQuantity(item.getQuantity());
                    itemDto.setPriceAtPurchase(item.getPriceAtPurchase());
                    itemDto.setSubtotal(
                            item.getPriceAtPurchase()
                                    .multiply(BigDecimal.valueOf(item.getQuantity()))
                    );
                    itemDto.setVendorId(item.getVendorId()); // direct Long field ✅
                    // vendor shop name from Vendor entity
                    Vendor vendor = vendorRepository.findByUserId(item.getVendorId())
                            .orElse(null);
                    if (vendor != null) {
                        itemDto.setVendorShopName(vendor.getShopName());
                    }
                    return itemDto;
                })
                .collect(Collectors.toList());

        BigDecimal responseTotal = vendorIdFilter == null
                ? order.getTotalAmount()
                : itemDtos.stream()
                .map(OrderResponseDto.OrderItemDto::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        dto.setTotalAmount(responseTotal);
        dto.setItems(itemDtos);
        return dto;
    }

}
