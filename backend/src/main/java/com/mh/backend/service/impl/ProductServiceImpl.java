package com.mh.backend.service.impl;

import com.mh.backend.dto.response.ProductResponseDto;
import com.mh.backend.model.Category;
import com.mh.backend.model.Product;
import com.mh.backend.model.Vendor;
import com.mh.backend.repository.CategoryRepository;
import com.mh.backend.repository.ProductRepository;
import com.mh.backend.repository.UserRepository;
import com.mh.backend.repository.VendorRepository;
import com.mh.backend.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;


@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final VendorRepository vendorRepository;
    private final UserRepository userRepository;

    @Transactional
    public Product createProduct(Product product, Long categoryId, Long userIdParam) {

        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new RuntimeException("Category not found"));

        // The frontend passes auth.user.id as the "vendorId" query parameter.
        // We must lookup the User first, then fetch the Vendor associated with that User.
        com.mh.backend.model.User currentUser = userRepository.findById(userIdParam)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        Vendor vendor = vendorRepository.findByUser(currentUser)
                .orElseThrow(() -> new RuntimeException("Vendor profile not found for this user. Please ensure you are registered as a Vendor."));

        product.setCategory(category);
        product.setVendor(vendor);

        return productRepository.save(product);
    }

    @Transactional(readOnly = true)
    public List<ProductResponseDto> getAllProducts() {
        return productRepository.findAll().stream()
                .map(this::mapToDto)
                .toList();
    }

    private ProductResponseDto mapToDto(Product product) {
        ProductResponseDto dto = new ProductResponseDto();

        dto.setId(product.getId());
        dto.setName(product.getName());
        dto.setDescription(product.getDescription());
        dto.setPrice(product.getPrice());
        dto.setStock(product.getStock());
        dto.setStatus(product.getStatus());
        dto.setImageUrl(product.getImageUrl());
        dto.setIsActive(product.getIsActive());
        dto.setSales(product.getSales());
        dto.setCreatedAt(product.getCreatedAt());
        dto.setUpdatedAt(product.getUpdatedAt());

        if (product.getCategory() != null) {
            ProductResponseDto.CategoryDto categoryDto = new ProductResponseDto.CategoryDto();
            categoryDto.setId(product.getCategory().getId());
            categoryDto.setName(product.getCategory().getName());
            dto.setCategory(categoryDto);
        }

        if (product.getVendor() != null) {
            ProductResponseDto.VendorDto vendorDto = new ProductResponseDto.VendorDto();
            vendorDto.setId(product.getVendor().getId());
            vendorDto.setShopName(product.getVendor().getShopName());
            vendorDto.setBusinessAddress(product.getVendor().getBusinessAddress());
            vendorDto.setGstNumber(product.getVendor().getGstNumber());
            vendorDto.setVendorStatus(product.getVendor().getVendorStatus());
            dto.setVendor(vendorDto);
        }

        return dto;
    }

    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));
    }

    public Product updateProduct(Long id, Product updated, Long categoryId) {

        Product product = getProductById(id);

        product.setName(updated.getName());
        product.setDescription(updated.getDescription());
        product.setPrice(updated.getPrice());
        product.setStock(updated.getStock());
        product.setImageUrl(updated.getImageUrl());

        if (categoryId != null) {
            Category category = categoryRepository.findById(categoryId)
                    .orElseThrow(() -> new RuntimeException("Category not found"));
            product.setCategory(category);
        }

        return productRepository.save(product);
    }

    public void deleteProduct(Long id) {
        productRepository.deleteById(id);
    }
}
