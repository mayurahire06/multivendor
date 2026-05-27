package com.mh.backend.service;

import com.mh.backend.dto.response.ProductResponseDto;
import com.mh.backend.model.Product;

import java.util.List;

public interface ProductService {
    Product createProduct(Product product, Long categoryId, Long vendorId);

    List<ProductResponseDto> getAllProducts();

    Product getProductById(Long id);

    Product updateProduct(Long id, Product product, Long categoryId);

    void deleteProduct(Long id);
}
