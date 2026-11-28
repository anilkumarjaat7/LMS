package com.lms.dto.response;

import java.time.LocalDateTime;

public record LessonResponse(
		Long id,
		Long moduleId,
		String name,
		String description,
		String videoUrl,
		String notesUrl,
		Integer sequenceNo,
		Integer durationMinutes,
		Boolean isFree,
		LocalDateTime createdAt,
		LocalDateTime updatedAt) {
}
