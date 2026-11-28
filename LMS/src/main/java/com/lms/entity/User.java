package com.lms.entity;

import java.time.LocalDateTime;

import com.lms.enums.Role;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

@Entity
@Table(name="users")
public class User {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;
	
	@Column(nullable = false, length = 100)
	private String username;
	
	@Column(nullable = false,unique = true, length = 150)
	private String email;

	private String phone;

	@Column(nullable = false, length = 100)
	private String password;
	
	@Enumerated(EnumType.STRING)
	 @Column(nullable = false, length = 20)
	private Role role = Role.USER;
	
	@Column(name = "profile_img", length = 500)
    private String profileImg;
	
	 @Column(name = "profile_img_public_id", length = 255)
	    private String profileImgPublicId;
	 
	 @Column(columnDefinition = "TEXT")
	    private String address;
	 
	 @Column(name = "is_active", nullable = false)
	    private Boolean isActive = true;

	
		 @Column(nullable = false)
	private boolean verfied = false;
		 
	
		 @Column(name = "created_at", nullable = false, updatable = false)
		    private LocalDateTime createdAt;

		    @Column(name = "updated_at")
		    private LocalDateTime updatedAt;
		 
		    
		    @PrePersist
		    protected void onCreate() {
		        this.createdAt = LocalDateTime.now();
		        this.updatedAt = LocalDateTime.now();
		    }

		    @PreUpdate
		    protected void onUpdate() {
		        this.updatedAt = LocalDateTime.now();
		    }
		    
		    
		    
		    
		    public User() {
				super();
			}

			public User(Integer id, String username, String email, String phone, String password, Role role,
					boolean verfied) {
				super();
				
				this.username = username;
				this.email = email;
				this.phone = phone;
				this.password = password;
				this.role = role;
				this.verfied = verfied;
				
			}

			public User(Integer id, String username, String email, String phone, String password, Role role,
					String profileImg, String profileImgPublicId, String address, Boolean isActive, boolean verfied,
					LocalDateTime createdAt, LocalDateTime updatedAt) {
				super();
				this.id = id;
				this.username = username;
				this.email = email;
				this.phone = phone;
				this.password = password;
				this.role = role;
				this.profileImg = profileImg;
				this.profileImgPublicId = profileImgPublicId;
				this.address = address;
				this.isActive = isActive;
				this.verfied = verfied;
				this.createdAt = createdAt;
				this.updatedAt = updatedAt;
			}

			public Integer getId() {
				return id;
			}

			public void setId(Integer id) {
				this.id = id;
			}

			public String getUsername() {
				return username;
			}

			public void setUsername(String username) {
				this.username = username;
			}

			public String getEmail() {
				return email;
			}

			public void setEmail(String email) {
				this.email = email;
			}

			public String getPhone() {
				return phone;
			}

			public void setPhone(String phone) {
				this.phone = phone;
			}

			public String getPassword() {
				return password;
			}

			public void setPassword(String password) {
				this.password = password;
			}

			public Role getRole() {
				return role;
			}

			public void setRole(Role role) {
				this.role = role;
			}

			public String getProfileImg() {
				return profileImg;
			}

			public void setProfileImg(String profileImg) {
				this.profileImg = profileImg;
			}

			public String getProfileImgPublicId() {
				return profileImgPublicId;
			}

			public void setProfileImgPublicId(String profileImgPublicId) {
				this.profileImgPublicId = profileImgPublicId;
			}

			public String getAddress() {
				return address;
			}

			public void setAddress(String address) {
				this.address = address;
			}

			public Boolean getIsActive() {
				return isActive;
			}

			public void setIsActive(Boolean isActive) {
				this.isActive = isActive;
			}

			public boolean isVerfied() {
				return verfied;
			}

			public void setVerfied(boolean verfied) {
				this.verfied = verfied;
			}

			public LocalDateTime getCreatedAt() {
				return createdAt;
			}

			public void setCreatedAt(LocalDateTime createdAt) {
				this.createdAt = createdAt;
			}

			public LocalDateTime getUpdatedAt() {
				return updatedAt;
			}

			public void setUpdatedAt(LocalDateTime updatedAt) {
				this.updatedAt = updatedAt;
			}

			@Override
			public String toString() {
				return "User [id=" + id + ", username=" + username + ", email=" + email + ", phone=" + phone
						+ ", password=" + password + ", role=" + role + ", profileImg=" + profileImg
						+ ", profileImgPublicId=" + profileImgPublicId + ", address=" + address + ", isActive="
						+ isActive + ", verfied=" + verfied + ", createdAt=" + createdAt + ", updatedAt=" + updatedAt
						+ "]";
			}

		 
		    
		    
		 
}
