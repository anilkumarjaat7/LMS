package com.lms.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.lms.dto.RegisterRequest;
import com.lms.dto.UserResponse;
import com.lms.entity.Role;
import com.lms.entity.User;
import com.lms.repository.UserRepository;

@Service
public class AuthService {
	
	@Autowired
	private UserRepository userRepo;
	
	@Autowired
	private  PasswordEncoder passwordEncoder;
	
	
	public UserResponse register(RegisterRequest request) {
		
		
		User user = new User();
		user.setUsername(request.getUsername());
		user.setEmail(request.getEmail());
		user.setPassword(passwordEncoder.encode(request.getPassword()));
		user.setRole(Role.STUDENT);
		
		User saveUser = userRepo.save(user);
		return response(saveUser);
	}
	
	
	private UserResponse response(User u) {
		return new UserResponse(u.getUsername(), u.getEmail(), u.getRole());
	}

}
