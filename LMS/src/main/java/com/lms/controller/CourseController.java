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

import com.lms.dto.request.CourseRequest;
import com.lms.dto.response.CourseResponse;
import com.lms.enums.Role;
import com.lms.service.CourseService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/courses")
public class CourseController {

	private final CourseService courseService;

	public CourseController(CourseService courseService) {
		this.courseService = courseService;
	}

	@GetMapping
	public List<CourseResponse> list(Authentication authentication) {
		return courseService.list(authentication.getName(), roleOf(authentication));
	}

	@GetMapping("/{id}")
	public CourseResponse get(@PathVariable Long id, Authentication authentication) {
		return courseService.get(id, authentication.getName(), roleOf(authentication));
	}

	@PostMapping
	public ResponseEntity<CourseResponse> create(@Valid @RequestBody CourseRequest request,
			Authentication authentication) {
		CourseResponse course = courseService.create(request, authentication.getName(), roleOf(authentication));
		return ResponseEntity.status(HttpStatus.CREATED).body(course);
	}

	@PutMapping("/{id}")
	public CourseResponse update(@PathVariable Long id, @Valid @RequestBody CourseRequest request,
			Authentication authentication) {
		return courseService.update(id, request, authentication.getName(), roleOf(authentication));
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> delete(@PathVariable Long id, Authentication authentication) {
		courseService.delete(id, authentication.getName(), roleOf(authentication));
		return ResponseEntity.noContent().build();
	}

	private Role roleOf(Authentication authentication) {
		for (GrantedAuthority authority : authentication.getAuthorities()) {
			String roleName = authority.getAuthority();
			if (roleName != null && roleName.startsWith("ROLE_")) {
				return Role.valueOf(roleName.substring("ROLE_".length()));
			}
		}
		throw new IllegalStateException("Authenticated user has no role");
	}
}
