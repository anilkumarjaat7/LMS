package com.lms.service;

import java.security.SecureRandom;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.lms.dto.AuthResponse;
import com.lms.dto.LoginRequest;
import com.lms.dto.RegisterRequest;
import com.lms.dto.UserResponse;
import com.lms.entity.User;
import com.lms.repository.UserRepository;
import com.lms.securitry.JwtService;

@Service
public class AuthService {

	@Autowired
	private UserRepository userRepo;

	@Autowired
	private PasswordEncoder passwordEncoder;
	
	@Autowired
	private EmailService emailService;
	
	@Autowired
	private JwtService jwtService;

	public Map<String , Object> register(RegisterRequest request) {

		if (userRepo.findByEmail(request.getEmail()).isPresent()) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
		}

		User user = new User();
		user.setUsername(request.getUsername());
		user.setEmail(request.getEmail());
		user.setPhone(request.getPhone());
		user.setPassword(passwordEncoder.encode(request.getPassword()));
		user.setVerfied(false);

		User saveUser = userRepo.save(user);
		
		String otp = createOtp();
		
		emailService.sendOtp(user.getEmail(), otp);
		
		
		
		return Map.of("message", "OTP sent to email", "user", response(user));
	}

	public AuthResponse login(LoginRequest request) {
		
		User user = userRepo.findByEmail(request.getEmail())
		.orElseThrow(()-> new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Invalid email or password"));
		
		if(! passwordEncoder.matches(request.getPassword(), user.getPassword())) {
			throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");	
		}
		
		if (!user.isVerfied()) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Email is not verified");
		
		
	   String accessToken = jwtService.accessToken(user);
		
		return new AuthResponse("user login Succfully", response(user), accessToken);
	}
	
	
	public UserResponse getMe(String email) {
		
		User user = userRepo.findByEmail(email)
		.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
		
		return response(user);
	}
	
	
	private UserResponse response(User u) {
		return new UserResponse(u.getUsername(), u.getEmail(),u.getPhone(), u.isVerfied());
	}
	
	private String createOtp() {
		return String.format("%06d", new SecureRandom().nextInt(1_000_000));
		}

}
