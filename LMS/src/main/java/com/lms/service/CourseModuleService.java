package com.lms.service;



import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.lms.dto.request.CourseModuleRequest;
import com.lms.dto.response.CourseModuleResponse;
import com.lms.entity.Course;
import com.lms.entity.CourseModule;
import com.lms.entity.User;
import com.lms.enums.Role;
import com.lms.repository.CourseModuleRepository;
import com.lms.repository.UserRepository;

@Service
@Transactional
public class CourseModuleService {

	private final CourseModuleRepository moduleRepository;
	private final CourseService courseService;
	private final UserRepository userRepository;
	private final MediaService mediaService;

	public CourseModuleService(CourseModuleRepository moduleRepository, CourseService courseService,
			UserRepository userRepository, MediaService mediaService) {
		this.moduleRepository = moduleRepository;
		this.courseService = courseService;
		this.userRepository = userRepository;
		this.mediaService = mediaService;
	}

	@Transactional(readOnly = true)
	public List<CourseModuleResponse> list(Long courseId, String email, Role role) {
		courseService.getReadableCourse(courseId, email, role);
		return moduleRepository.findByCourseIdOrderBySequenceNoAsc(courseId).stream()
				.map(this::toResponse).toList();
	}

	@Transactional(readOnly = true)
	public CourseModuleResponse get(Long courseId, Long moduleId, String email, Role role) {
		courseService.getReadableCourse(courseId, email, role);
		return toResponse(findModule(courseId, moduleId));
	}

	public CourseModuleResponse create(Long courseId, CourseModuleRequest request, String email, Role role) {
		Course course = courseService.getManageableCourse(courseId, email, role);
		validateIconKey(request.getModuleIconKey(), email, role);
		CourseModule module = new CourseModule();
		module.setCourse(course);
		apply(request, module);
		return toResponse(moduleRepository.save(module));
	}

	public CourseModuleResponse update(Long courseId, Long moduleId, CourseModuleRequest request,
			String email, Role role) {
		courseService.getManageableCourse(courseId, email, role);
		CourseModule module = findModule(courseId, moduleId);
		validateIconKey(request.getModuleIconKey(), email, role);
		apply(request, module);
		return toResponse(moduleRepository.save(module));
	}

	public void delete(Long courseId, Long moduleId, String email, Role role) {
		courseService.getManageableCourse(courseId, email, role);
		moduleRepository.delete(findModule(courseId, moduleId));
	}

	private void apply(CourseModuleRequest request, CourseModule module) {
		module.setName(request.getName());
		module.setModuleIcon(null);
		module.setModuleIconPublicId(request.getModuleIconKey());
		module.setSequenceNo(request.getSequenceNo());
	}

	private void validateIconKey(String key, String email, Role role) {
		if (role != Role.ADMIN) {
			mediaService.validateOwner(key, findUser(email));
		}
	}

	private CourseModuleResponse toResponse(CourseModule module) {
		String iconUrl = module.getModuleIconPublicId() == null
				? module.getModuleIcon()
				: mediaService.getDownloadUrl(module.getModuleIconPublicId());
		return new CourseModuleResponse(module.getId(), module.getCourse().getId(), module.getName(), iconUrl,
				module.getSequenceNo(), module.getCreatedAt(), module.getUpdatedAt());
	}

	private CourseModule findModule(Long courseId, Long moduleId) {
		CourseModule module = moduleRepository.findById(moduleId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Course module not found"));
		if (!module.getCourse().getId().equals(courseId)) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Course module not found");
		}
		return module;
	}

	private User findUser(String email) {
		return userRepository.findByEmail(email)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
	}
}
