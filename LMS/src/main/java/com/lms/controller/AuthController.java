package com.lms.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.lms.dto.RegisterRequest;
import com.lms.entity.User;
import com.lms.service.AuthService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
	
	@Autowired
	private AuthService authService;
	
	
	
	


	@PostMapping("/register")
	public ResponseEntity<?> signup( @Valid @RequestBody RegisterRequest request) {
		
		return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
	}
	

	public String login() {
		return "i am login";
	}

}
