package com.lms.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.lms.entity.User;
import com.lms.repository.UserRepository;
import com.lms.service.MediaService;

import jakarta.validation.constraints.NotNull;

@RestController
@RequestMapping("/api/media")
public class MediaController {

	private final MediaService mediaService;
	private final UserRepository userRepository;

	public MediaController(MediaService mediaService, UserRepository userRepository) {
		this.mediaService = mediaService;
		this.userRepository = userRepository;
	}

	@PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public ResponseEntity<MediaService.MediaUpload> upload(
			@RequestParam("file") @NotNull MultipartFile file,
			Authentication authentication) {
		User user = userRepository.findByEmail(authentication.getName())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
		return ResponseEntity.status(HttpStatus.CREATED).body(mediaService.upload(file, user));
	}
}
