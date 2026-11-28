package com.lms.dto.response;

import com.lms.enums.Role;

public class UserResponse {

	private final String username;
	private final String email;
	private final String phone;
	private final Boolean verfied;
	private final Role role;

	public UserResponse(String username, String email, String phone, Boolean verfied, Role role) {
		super();
		this.username = username;
		this.email = email;
		this.phone = phone;
		this.verfied = verfied;
		this.role = role;
	}



	public String getUsername() {
		return username;
	}



	public String getEmail() {
		return email;
	}



	public String getPhone() {
		return phone;
	}



	public Boolean getVerfied() {
		return verfied;
	}

	public Role getRole() {
		return role;
	}
}
