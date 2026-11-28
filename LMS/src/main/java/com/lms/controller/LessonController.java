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

import com.lms.dto.request.LessonRequest;
import com.lms.dto.response.LessonResponse;
import com.lms.enums.Role;
import com.lms.service.LessonService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/courses/{courseId}/modules/{moduleId}/lessons")
public class LessonController {

	private final LessonService lessonService;

	public LessonController(LessonService lessonService) {
		this.lessonService = lessonService;
	}

	@GetMapping
	public List<LessonResponse> list(@PathVariable Long courseId, @PathVariable Long moduleId,
			Authentication authentication) {
		return lessonService.list(courseId, moduleId, authentication.getName(), getRole(authentication));
	}

	@GetMapping("/{lessonId}")
	public LessonResponse get(@PathVariable Long courseId, @PathVariable Long moduleId, @PathVariable Long lessonId,
			Authentication authentication) {
		return lessonService.get(courseId, moduleId, lessonId, authentication.getName(),
				getRole(authentication));
	}

	@PostMapping
	public ResponseEntity<LessonResponse> create(@PathVariable Long courseId, @PathVariable Long moduleId,
			@Valid @RequestBody LessonRequest request, Authentication authentication) {
		LessonResponse lesson = lessonService.create(courseId, moduleId, request, authentication.getName(),
				getRole(authentication));
		return ResponseEntity.status(HttpStatus.CREATED).body(lesson);
	}

	@PutMapping("/{lessonId}")
	public LessonResponse update(@PathVariable Long courseId, @PathVariable Long moduleId,
			@PathVariable Long lessonId, @Valid @RequestBody LessonRequest request, Authentication authentication) {
		return lessonService.update(courseId, moduleId, lessonId, request, authentication.getName(),
				getRole(authentication));
	}

	@DeleteMapping("/{lessonId}")
	public ResponseEntity<Void> delete(@PathVariable Long courseId, @PathVariable Long moduleId,
			@PathVariable Long lessonId, Authentication authentication) {
		lessonService.delete(courseId, moduleId, lessonId, authentication.getName(),
				getRole(authentication));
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
