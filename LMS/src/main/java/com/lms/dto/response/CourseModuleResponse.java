package com.lms.dto.response;

import java.time.LocalDateTime;

public record CourseModuleResponse(
		Long id,
		Long courseId,
		String name,
		String iconUrl,
		Integer sequenceNo,
		LocalDateTime createdAt,
		LocalDateTime updatedAt) {
}
