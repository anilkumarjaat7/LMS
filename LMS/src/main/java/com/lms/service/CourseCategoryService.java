package com.lms.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.lms.dto.request.CategoryRequest;
import com.lms.dto.response.CategoryResponse;
import com.lms.entity.CourseCategory;
import com.lms.entity.User;
import com.lms.enums.Role;
import com.lms.repository.CourseCategoryRepository;
import com.lms.repository.CourseRepository;
import com.lms.repository.UserRepository;

@Service
@Transactional
public class CourseCategoryService {

	private final CourseCategoryRepository categoryRepository;
	private final CourseRepository courseRepository;
	private final UserRepository userRepository;
	private final MediaService mediaService;

	public CourseCategoryService(CourseCategoryRepository categoryRepository, CourseRepository courseRepository,
			UserRepository userRepository, MediaService mediaService) {
		this.categoryRepository = categoryRepository;
		this.courseRepository = courseRepository;
		this.userRepository = userRepository;
		this.mediaService = mediaService;
	}

	@Transactional(readOnly = true)
	public List<CategoryResponse> list() {
		return categoryRepository.findAll().stream().map(this::toResponse).toList();
	}

	@Transactional(readOnly = true)
	public CategoryResponse get(Long id) {
		return toResponse(findCategory(id));
	}

	public CategoryResponse create(CategoryRequest request, String email, Role role) {
		requireCategoryCreator(role);
		User actor = findUser(email);
		if (categoryRepository.existsByName(request.getName())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Category name already exists");
		}
		mediaService.validateOwner(request.getCategoryIconKey(), actor);
		CourseCategory category = new CourseCategory();
		apply(request, category);
		return toResponse(categoryRepository.save(category));
	}

	public CategoryResponse update(Long id, CategoryRequest request, String email, Role role) {
		requireAdmin(role);
		User actor = findUser(email);
		CourseCategory category = findCategory(id);
		categoryRepository.findByName(request.getName()).ifPresent(existing -> {
			if (!existing.getId().equals(id)) {
				throw new ResponseStatusException(HttpStatus.CONFLICT, "Category name already exists");
			}
		});
		mediaService.validateOwner(request.getCategoryIconKey(), actor);
		apply(request, category);
		return toResponse(categoryRepository.save(category));
	}

	public void delete(Long id, Role role) {
		requireAdmin(role);
		if (courseRepository.existsByCategory_Id(id)) {
			throw new ResponseStatusException(HttpStatus.CONFLICT,
					"Remove this category from courses before deleting it");
		}
		categoryRepository.delete(findCategory(id));
	}

	private void apply(CategoryRequest request, CourseCategory category) {
		category.setName(request.getName());
		category.setTitle(request.getTitle());
		category.setDescription(request.getDescription());
		category.setCategoryIcon(null);
		category.setCategoryIconPublicId(request.getCategoryIconKey());
	}

	private CategoryResponse toResponse(CourseCategory category) {
		String iconUrl = category.getCategoryIconPublicId() == null
				? category.getCategoryIcon()
				: mediaService.getDownloadUrl(category.getCategoryIconPublicId());
		return new CategoryResponse(category.getId(), category.getName(), category.getTitle(),
				category.getDescription(), iconUrl);
	}

	private CourseCategory findCategory(Long id) {
		return categoryRepository.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Category not found"));
	}

	private User findUser(String email) {
		return userRepository.findByEmail(email)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
	}

	private void requireAdmin(Role role) {
		if (role != Role.ADMIN) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only admins can manage categories");
		}
	}

	private void requireCategoryCreator(Role role) {
		if (role != Role.ADMIN && role != Role.TEACHER) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only admins and teachers can create categories");
		}
	}
}
