package com.lms.dto.response;

import com.lms.entity.User;
import com.lms.enums.Role;

public record AdminUserResponse(
		Integer id,
		String username,
		String email,
		String phone,
		Role role,
		boolean verified,
		Boolean active) {

	public static AdminUserResponse from(User user) {
		return new AdminUserResponse(user.getId(), user.getUsername(), user.getEmail(), user.getPhone(),
				user.getRole(), user.isVerfied(), user.getIsActive());
	}
}
