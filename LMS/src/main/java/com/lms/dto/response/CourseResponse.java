package com.lms.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.lms.enums.CourseStatus;

public record CourseResponse(
		Long id,
		String name,
		String title,
		String shortDesc,
		String longDesc,
		BigDecimal price,
		String curriculum,
		String bannerImageUrl,
		String cardImageUrl,
		CourseStatus status,
		String teacherName,
		String categoryName,
		LocalDateTime createdAt,
		LocalDateTime updatedAt) {
}
