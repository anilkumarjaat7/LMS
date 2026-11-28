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

import com.lms.dto.request.CourseModuleRequest;
import com.lms.dto.response.CourseModuleResponse;
import com.lms.enums.Role;
import com.lms.service.CourseModuleService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/courses/{courseId}/modules")
public class CourseModuleController {

	private final CourseModuleService moduleService;

	public CourseModuleController(CourseModuleService moduleService) {
		this.moduleService = moduleService;
	}

	@GetMapping
	public List<CourseModuleResponse> list(@PathVariable Long courseId, Authentication authentication) {
		return moduleService.list(courseId, authentication.getName(), getRole(authentication));
	}

	@GetMapping("/{moduleId}")
	public CourseModuleResponse get(@PathVariable Long courseId, @PathVariable Long moduleId,
			Authentication authentication) {
		return moduleService.get(courseId, moduleId, authentication.getName(), getRole(authentication));
	}

	@PostMapping
	public ResponseEntity<CourseModuleResponse> create(@PathVariable Long courseId,
			@Valid @RequestBody CourseModuleRequest request, Authentication authentication) {
		CourseModuleResponse module = moduleService.create(courseId, request, authentication.getName(),
				getRole(authentication));
		return ResponseEntity.status(HttpStatus.CREATED).body(module);
	}

	@PutMapping("/{moduleId}")
	public CourseModuleResponse update(@PathVariable Long courseId, @PathVariable Long moduleId,
			@Valid @RequestBody CourseModuleRequest request, Authentication authentication) {
		return moduleService.update(courseId, moduleId, request, authentication.getName(),
				getRole(authentication));
	}

	@DeleteMapping("/{moduleId}")
	public ResponseEntity<Void> delete(@PathVariable Long courseId, @PathVariable Long moduleId,
			Authentication authentication) {
		moduleService.delete(courseId, moduleId, authentication.getName(), getRole(authentication));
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
