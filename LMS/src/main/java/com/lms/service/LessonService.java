package com.lms.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.lms.dto.response.LessonResponse;
import com.lms.dto.request.LessonRequest;
import com.lms.entity.CourseModule;
import com.lms.entity.Lesson;
import com.lms.entity.User;
import com.lms.enums.Role;
import com.lms.repository.CourseModuleRepository;
import com.lms.repository.LessonRepository;
import com.lms.repository.UserRepository;

@Service
@Transactional
public class LessonService {

	private final LessonRepository lessonRepository;
	private final CourseModuleRepository moduleRepository;
	private final CourseService courseService;
	private final UserRepository userRepository;
	private final MediaService mediaService;

	public LessonService(LessonRepository lessonRepository, CourseModuleRepository moduleRepository,
			CourseService courseService, UserRepository userRepository, MediaService mediaService) {
		this.lessonRepository = lessonRepository;
		this.moduleRepository = moduleRepository;
		this.courseService = courseService;
		this.userRepository = userRepository;
		this.mediaService = mediaService;
	}

	@Transactional(readOnly = true)
	public List<LessonResponse> list(Long courseId, Long moduleId, String email, Role role) {
		findAccessibleModule(courseId, moduleId, email, role, false);
		return lessonRepository.findByModuleIdOrderBySequenceNoAsc(moduleId).stream()
				.map(this::toResponse).toList();
	}

	@Transactional(readOnly = true)
	public LessonResponse get(Long courseId, Long moduleId, Long lessonId, String email, Role role) {
		findAccessibleModule(courseId, moduleId, email, role, false);
		return toResponse(findLesson(moduleId, lessonId));
	}

	public LessonResponse create(Long courseId, Long moduleId, LessonRequest request, String email, Role role) {
		CourseModule module = findAccessibleModule(courseId, moduleId, email, role, true);
		validateMediaKeys(request, email, role);
		Lesson lesson = new Lesson();
		lesson.setModule(module);
		apply(request, lesson);
		return toResponse(lessonRepository.save(lesson));
	}

	public LessonResponse update(Long courseId, Long moduleId, Long lessonId, LessonRequest request,
			String email, Role role) {
		findAccessibleModule(courseId, moduleId, email, role, true);
		Lesson lesson = findLesson(moduleId, lessonId);
		validateMediaKeys(request, email, role);
		apply(request, lesson);
		return toResponse(lessonRepository.save(lesson));
	}

	public void delete(Long courseId, Long moduleId, Long lessonId, String email, Role role) {
		findAccessibleModule(courseId, moduleId, email, role, true);
		lessonRepository.delete(findLesson(moduleId, lessonId));
	}

	private CourseModule findAccessibleModule(Long courseId, Long moduleId, String email,
			Role role, boolean requireEdit) {
		if (requireEdit) {
			courseService.getManageableCourse(courseId, email, role);
		} else {
			courseService.getReadableCourse(courseId, email, role);
		}
		CourseModule module = moduleRepository.findById(moduleId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Course module not found"));
		if (!module.getCourse().getId().equals(courseId)) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Course module not found");
		}
		return module;
	}

	private Lesson findLesson(Long moduleId, Long lessonId) {
		Lesson lesson = lessonRepository.findById(lessonId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Lesson not found"));
		if (!lesson.getModule().getId().equals(moduleId)) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Lesson not found");
		}
		return lesson;
	}

	private void validateMediaKeys(LessonRequest request, String email, Role role) {
		if (role != Role.ADMIN) {
			User user = userRepository.findByEmail(email)
					.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
			mediaService.validateOwner(request.getVideoObjectKey(), user);
			mediaService.validateOwner(request.getNotesObjectKey(), user);
		}
	}

	private void apply(LessonRequest request, Lesson lesson) {
		lesson.setName(request.getName());
		lesson.setDescription(request.getDescription());
		lesson.setVideoUrl(null);
		lesson.setVideoPublicId(request.getVideoObjectKey());
		lesson.setNotesUrl(null);
		lesson.setNotesPublicId(request.getNotesObjectKey());
		lesson.setSequenceNo(request.getSequenceNo());
		lesson.setDurationMinutes(request.getDurationMinutes());
		lesson.setIsFree(request.getIsFree() == null ? Boolean.FALSE : request.getIsFree());
	}

	private LessonResponse toResponse(Lesson lesson) {
		String videoUrl = lesson.getVideoPublicId() == null
				? lesson.getVideoUrl()
				: mediaService.getDownloadUrl(lesson.getVideoPublicId());
		String notesUrl = lesson.getNotesPublicId() == null
				? lesson.getNotesUrl()
				: mediaService.getDownloadUrl(lesson.getNotesPublicId());
		return new LessonResponse(lesson.getId(), lesson.getModule().getId(), lesson.getName(),
				lesson.getDescription(), videoUrl, notesUrl, lesson.getSequenceNo(),
				lesson.getDurationMinutes(), lesson.getIsFree(), lesson.getCreatedAt(), lesson.getUpdatedAt());
	}
}
