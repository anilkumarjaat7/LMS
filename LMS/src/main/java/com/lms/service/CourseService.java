package com.lms.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.lms.dto.request.CourseRequest;
import com.lms.dto.response.CourseResponse;
import com.lms.entity.Course;
import com.lms.entity.CourseCategory;
import com.lms.entity.User;
import com.lms.enums.CourseStatus;
import com.lms.enums.Role;
import com.lms.repository.CourseCategoryRepository;
import com.lms.repository.CourseRepository;
import com.lms.repository.UserRepository;

@Service
@Transactional
public class CourseService {

	private final CourseRepository courseRepository;
	private final UserRepository userRepository;
	private final CourseCategoryRepository categoryRepository;
	private final MediaService mediaService;

	public CourseService(CourseRepository courseRepository, UserRepository userRepository,
			CourseCategoryRepository categoryRepository, MediaService mediaService) {
		this.courseRepository = courseRepository;
		this.userRepository = userRepository;
		this.categoryRepository = categoryRepository;
		this.mediaService = mediaService;
	}

	public CourseResponse create(CourseRequest request, String email, Role role) {
		User actor = findUser(email);
		requireCourseEditor(role);
		User teacher = actor;
		if (request.getTeacherId() != null) {
			if (role != Role.ADMIN) {
				throw new ResponseStatusException(HttpStatus.FORBIDDEN,
						"Only admins can assign a course to another teacher");
			}
			teacher = userRepository.findById(request.getTeacherId())
					.filter(user -> user.getRole() == Role.TEACHER)
					.orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
							"Assigned user must have the TEACHER role"));
		}
		validateMediaKeys(request, actor, role);
		Course course = new Course();
		course.setTeacher(teacher);
		apply(request, course);
		return toResponse(courseRepository.save(course));
	}

	@Transactional(readOnly = true)
	public List<CourseResponse> list(String email, Role role) {
		if (role == Role.USER) {
			return courseRepository.findByStatusOrderByCreatedAtDesc(CourseStatus.PUBLISHED)
					.stream().map(this::toResponse).toList();
		}
		requireCourseEditor(role);
		return courseRepository.findAllByOrderByCreatedAtDesc().stream().map(this::toResponse).toList();
	}

	@Transactional(readOnly = true)
	public CourseResponse get(Long id, String email, Role role) {
		Course course = getReadableCourse(id, email, role);
		return toResponse(course);
	}

	public CourseResponse update(Long id, CourseRequest request, String email, Role role) {
		User actor = findUser(email);
		Course course = getManageableCourse(id, actor, role);
		if (request.getTeacherId() != null) {
			if (role != Role.ADMIN) {
				throw new ResponseStatusException(HttpStatus.FORBIDDEN,
						"Only admins can reassign a course");
			}
			User teacher = userRepository.findById(request.getTeacherId())
					.filter(user -> user.getRole() == Role.TEACHER)
					.orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
							"Assigned user must have the TEACHER role"));
			course.setTeacher(teacher);
		}
		validateMediaKeys(request, actor, role);
		apply(request, course);
		return toResponse(courseRepository.save(course));
	}

	public void delete(Long id, String email, Role role) {
		User actor = findUser(email);
		Course course = getManageableCourse(id, actor, role);
		courseRepository.delete(course);
	}

	@Transactional(readOnly = true)
	public Course getReadableCourse(Long id, String email, Role role) {
		Course course = findCourse(id);
		if (role == Role.USER && course.getStatus() != CourseStatus.PUBLISHED) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Course not found");
		}
		if (role != Role.USER) {
			requireCourseEditor(role);
		}
		return course;
	}

	public Course getManageableCourse(Long id, String email, Role role) {
		return getManageableCourse(id, findUser(email), role);
	}

	private Course getManageableCourse(Long id, User actor, Role role) {
		Course course = findCourse(id);
		requireCanManage(course, actor, role);
		return course;
	}

	private void apply(CourseRequest request, Course course) {
		course.setName(request.getName());
		course.setTitle(request.getTitle());
		course.setShortDesc(request.getShortDesc());
		course.setLongDesc(request.getLongDesc());
		course.setPrice(request.getPrice() == null ? BigDecimal.ZERO : request.getPrice());
		course.setCurriculum(request.getCurriculum());
		course.setBannerImg(null);
		course.setBannerImgPublicId(request.getBannerImageKey());
		course.setCardImg(null);
		course.setCardImgPublicId(request.getCardImageKey());
		if (request.getStatus() != null) {
			course.setStatus(request.getStatus());
		}
		course.setCategory(request.getCategoryId() == null ? null : categoryRepository.findById(request.getCategoryId())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Category not found")));
	}

	private void validateMediaKeys(CourseRequest request, User actor, Role role) {
		if (role != Role.ADMIN) {
			mediaService.validateOwner(request.getBannerImageKey(), actor);
			mediaService.validateOwner(request.getCardImageKey(), actor);
		}
	}

	private CourseResponse toResponse(Course course) {
		CourseCategory category = course.getCategory();
		return new CourseResponse(course.getId(), course.getName(), course.getTitle(), course.getShortDesc(),
				course.getLongDesc(), course.getPrice(), course.getCurriculum(),
				mediaService.getDownloadUrl(course.getBannerImgPublicId()),
				mediaService.getDownloadUrl(course.getCardImgPublicId()), course.getStatus(),
				course.getTeacher().getUsername(), category == null ? null : category.getName(),
				course.getCreatedAt(), course.getUpdatedAt());
	}

	private User findUser(String email) {
		return userRepository.findByEmail(email)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
	}

	private Course findCourse(Long id) {
		return courseRepository.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Course not found"));
	}

	private void requireCanManage(Course course, User actor, Role role) {
		requireCourseEditor(role);
		if (role == Role.TEACHER && !course.getTeacher().getId().equals(actor.getId())) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Teachers can manage only their own courses");
		}
	}

	private void requireCourseEditor(Role role) {
		if (role != Role.ADMIN && role != Role.TEACHER) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Course editing is not allowed");
		}
	}
}
