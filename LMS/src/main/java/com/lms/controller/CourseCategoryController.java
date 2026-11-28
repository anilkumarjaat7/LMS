package com.lms.controller;



import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.lms.dto.request.CategoryRequest;
import com.lms.dto.response.CategoryResponse;
import com.lms.enums.Role;
import com.lms.service.CourseCategoryService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/course-categories")
public class CourseCategoryController {

	private final CourseCategoryService categoryService;

	public CourseCategoryController(CourseCategoryService categoryService) {
		this.categoryService = categoryService;
	}

	@GetMapping
	public List<CategoryResponse> list() {
		return categoryService.list();
	}

	@GetMapping("/{id}")
	public CategoryResponse get(@PathVariable Long id) {
		return categoryService.get(id);
	}

	@PostMapping
	public ResponseEntity<CategoryResponse> create(@Valid @RequestBody CategoryRequest request,
			Authentication authentication) {
		CategoryResponse category = categoryService.create(request, authentication.getName(),
				getRole(authentication));
		return ResponseEntity.status(HttpStatus.CREATED).body(category);
	}

	@PutMapping("/{id}")
	public CategoryResponse update(@PathVariable Long id, @Valid @RequestBody CategoryRequest request,
			Authentication authentication) {
		return categoryService.update(id, request, authentication.getName(), getRole(authentication));
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> delete(@PathVariable Long id, Authentication authentication) {
		categoryService.delete(id, getRole(authentication));
		return ResponseEntity.noContent().build();
	}

	private Role getRole(Authentication authentication) {
		for (GrantedAuthority authority : authentication.getAuthorities()) {
			String roleName = authority.getAuthority();
			if (roleName != null && roleName.startsWith("ROLE_")) {
				return Role.valueOf(roleName.substring("ROLE_".length()));
			}
		}
		throw new IllegalStateException("Authenticated user has no role");
	}
}
