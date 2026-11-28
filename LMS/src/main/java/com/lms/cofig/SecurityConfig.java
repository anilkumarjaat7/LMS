package com.lms.cofig;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.http.HttpMethod;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import com.lms.securitry.JwtAuthenticationFilter;

@Configuration
public class SecurityConfig {
	
	@Bean
	public PasswordEncoder passwordEncoder() {
		return new BCryptPasswordEncoder();
	}
	
	@Bean
	public SecurityFilterChain securityFilterChain(HttpSecurity http,
			JwtAuthenticationFilter jwtAuthenticationFilter) throws Exception {
		return  http
				.csrf(csrf -> csrf.disable())
				.sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
						.requestMatchers(
								"/api/auth/register",
								"/api/auth/login",
								"/api/auth/verify-email",
								"/api/auth/refresh-token",
								"/api/auth/logout",
								"/api/auth/logout-all").permitAll()
						.requestMatchers(HttpMethod.GET, "/api/courses/**")
								.hasAnyRole("ADMIN", "TEACHER", "USER")
						.requestMatchers("/api/courses/**").hasAnyRole("ADMIN", "TEACHER")
						.requestMatchers(HttpMethod.GET, "/api/course-categories/**")
								.hasAnyRole("ADMIN", "TEACHER", "USER")
						.requestMatchers(HttpMethod.POST, "/api/course-categories")
								.hasAnyRole("ADMIN", "TEACHER")
						.requestMatchers("/api/course-categories/**").hasRole("ADMIN")
						.requestMatchers("/api/media/**").hasAnyRole("ADMIN", "TEACHER")
						.requestMatchers("/api/admin/**").hasRole("ADMIN")
						.anyRequest().authenticated())
				.addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)
                .build();
	}

}
