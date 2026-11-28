package com.lms.dto.response;

public record CategoryResponse(
		Long id,
		String name,
		String title,
		String description,
		String iconUrl) {
}
