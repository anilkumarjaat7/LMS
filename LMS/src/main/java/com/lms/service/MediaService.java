package com.lms.service;



import java.io.IOException;
import java.time.Duration;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.lms.entity.User;

import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest;

@Service
public class MediaService {

	private static final long MAX_FILE_SIZE = 500L * 1024 * 1024;
	private static final Duration URL_LIFETIME = Duration.ofMinutes(15);
	private static final Map<String, String> ALLOWED_TYPES = Map.of(
			"jpg", "image/jpeg",
			"jpeg", "image/jpeg",
			"png", "image/png",
			"webp", "image/webp",
			"mp4", "video/mp4",
			"webm", "video/webm",
			"mov", "video/quicktime",
			"pdf", "application/pdf");

	private final S3Client s3Client;
	private final S3Presigner s3Presigner;
	private final String bucket;

	public MediaService(ObjectProvider<S3Client> s3Client,
			ObjectProvider<S3Presigner> s3Presigner,
			@Value("${app.aws.s3.bucket:}") String bucket) {
		this.s3Client = s3Client.getIfAvailable();
		this.s3Presigner = s3Presigner.getIfAvailable();
		this.bucket = bucket;
	}

	public MediaUpload upload(MultipartFile file, User user) {
		requireConfigured();
		String extension = extensionOf(file.getOriginalFilename());
		String expectedContentType = ALLOWED_TYPES.get(extension);
		if (expectedContentType == null || !expectedContentType.equalsIgnoreCase(file.getContentType())) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported media type");
		}
		if (file.isEmpty() || file.getSize() > MAX_FILE_SIZE) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
					"File must be non-empty and no larger than 500 MB");
		}

		String key = "lms/" + user.getId() + "/" + UUID.randomUUID() + "." + extension;
		try (var inputStream = file.getInputStream()) {
			s3Client.putObject(PutObjectRequest.builder()
					.bucket(bucket)
					.key(key)
					.contentType(expectedContentType)
					.build(), RequestBody.fromInputStream(inputStream, file.getSize()));
		} catch (IOException exception) {
			throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Unable to read uploaded media", exception);
		}
		return new MediaUpload(key, getDownloadUrl(key));
	}

	public String getDownloadUrl(String key) {
		if (key == null || key.isBlank()) {
			return null;
		}
		requireConfigured();
		GetObjectPresignRequest request = GetObjectPresignRequest.builder()
				.signatureDuration(URL_LIFETIME)
				.getObjectRequest(GetObjectRequest.builder().bucket(bucket).key(key).build())
				.build();
		return s3Presigner.presignGetObject(request).url().toString();
	}

	public void validateOwner(String key, User user) {
		if (key != null && !key.isBlank() && !key.startsWith("lms/" + user.getId() + "/")) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
					"Media key must belong to the authenticated user");
		}
	}

	private void requireConfigured() {
		if (bucket.isBlank() || s3Client == null || s3Presigner == null) {
			throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
					"AWS S3 media storage is not configured");
		}
	}

	private String extensionOf(String filename) {
		if (filename == null) {
			return "";
		}
		int dot = filename.lastIndexOf('.');
		return dot < 0 ? "" : filename.substring(dot + 1).toLowerCase(Locale.ROOT);
	}

	public record MediaUpload(String objectKey, String signedUrl) {
	}
}



