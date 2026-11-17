package com.lms.dto;

import com.lms.entity.Role;

public class UserResponse {

	private final String username;
	private final String email;
	private final Role role;
	
	
	
	
	
	

	
	public UserResponse(String username, String email, Role role) {
		super();
		this.username = username;
		this.email = email;
		this.role = role;
		
	}
	public String getUsername() {
		return username;
	}
	public String getEmail() {
		return email;
	}
	public Role getRole() {
		return role;
	}
	
	
	
	
}
