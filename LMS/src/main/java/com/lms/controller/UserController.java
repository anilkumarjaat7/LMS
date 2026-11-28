package com.lms.controller;


import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.lms.dto.response.AdminUserResponse;
import com.lms.entity.User;
import com.lms.enums.Role;
import com.lms.repository.AuthSessionRepository;
import com.lms.repository.CourseRepository;
import com.lms.repository.EmailOtpRepository;
import com.lms.repository.UserRepository;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

@RestController
@RequestMapping("/api/admin/users")
public class UserController {

	private final UserRepository userRepository;
	private final CourseRepository courseRepository;
	private final AuthSessionRepository authSessionRepository;
	private final EmailOtpRepository emailOtpRepository;

	public UserController(UserRepository userRepository, CourseRepository courseRepository,
			AuthSessionRepository authSessionRepository, EmailOtpRepository emailOtpRepository) {
		this.userRepository = userRepository;
		this.courseRepository = courseRepository;
		this.authSessionRepository = authSessionRepository;
		this.emailOtpRepository = emailOtpRepository;
	}

	@GetMapping
	public List<AdminUserResponse> listUsers() {
		return userRepository.findAll().stream().map(AdminUserResponse::from).toList();
	}

	@PatchMapping("/{id}/role")
	@Transactional
	public AdminUserResponse updateRole(@PathVariable Integer id, @Valid @RequestBody RoleRequest request) {
		User user = findUser(id);
		if (user.getRole() == Role.TEACHER && request.getRole() != Role.TEACHER
				&& courseRepository.existsByTeacher_Id(id)) {
			throw new ResponseStatusException(HttpStatus.CONFLICT,
					"Reassign or delete this teacher's courses before changing their role");
		}
		user.setRole(request.getRole());
		return AdminUserResponse.from(userRepository.save(user));
	}

	@DeleteMapping("/{id}")
	@Transactional
	public ResponseEntity<Void> deleteUser(@PathVariable Integer id, Authentication authentication) {
		User user = findUser(id);
		if (user.getEmail().equals(authentication.getName())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Admins cannot delete their own account");
		}
		if (courseRepository.existsByTeacher_Id(id)) {
			throw new ResponseStatusException(HttpStatus.CONFLICT,
					"Reassign or delete this user's courses before deleting the account");
		}
		authSessionRepository.deleteByUser(user);
		emailOtpRepository.deleteByUser(user);
		userRepository.delete(user);
		return ResponseEntity.noContent().build();
	}

	private User findUser(Integer id) {
		return userRepository.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
	}

	public static class RoleRequest {

		@NotNull
		private Role role;

		public RoleRequest() {
		}

		public RoleRequest(Role role) {
			this.role = role;
		}

		public Role getRole() {
			return role;
		}

		public void setRole(Role role) {
			this.role = role;
		}
	}
}
