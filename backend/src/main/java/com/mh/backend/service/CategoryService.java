package com.mh.backend.service;

import com.mh.backend.dto.request.CategoryRequestDto;
import com.mh.backend.model.Category;

import java.util.List;

public interface CategoryService {
    Category createCategory(CategoryRequestDto category);

    List<Category> getAllCategories();

    Category getCategoryById(Long id);

    Category updateCategory(Long id, Category category);

    void deleteCategory(Long id);
}
