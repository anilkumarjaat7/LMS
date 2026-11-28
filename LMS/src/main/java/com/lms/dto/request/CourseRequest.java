package com.lms.dto.request;

import java.math.BigDecimal;

import com.lms.enums.CourseStatus;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

public class CourseRequest {

    private Long categoryId;

    @NotBlank(message = "Course name is required")
    @Size(max = 150, message = "Name must not exceed 150 characters")
    private String name;

    @NotBlank(message = "Course title is required")
    @Size(max = 200, message = "Title must not exceed 200 characters")
    private String title;

    @Size(max = 500, message = "Short description must not exceed 500 characters")
    private String shortDesc;

    private String longDesc;

    @PositiveOrZero(message = "Price must be zero or positive")
    private BigDecimal price;

    private String curriculum;

    @Size(max = 255, message = "Banner image key must not exceed 255 characters")
    private String bannerImageKey;

    @Size(max = 255, message = "Card image key must not exceed 255 characters")
    private String cardImageKey;

    private CourseStatus status;

    private Integer teacherId;

	public CourseRequest() {
		super();
	}

	public Long getCategoryId() {
		return categoryId;
	}

	public void setCategoryId(Long categoryId) {
		this.categoryId = categoryId;
	}

	public String getName() {
		return name;
	}

	public void setName(String name) {
		this.name = name;
	}

	public String getTitle() {
		return title;
	}

	public void setTitle(String title) {
		this.title = title;
	}

	public String getShortDesc() {
		return shortDesc;
	}

	public void setShortDesc(String shortDesc) {
		this.shortDesc = shortDesc;
	}

	public String getLongDesc() {
		return longDesc;
	}

	public void setLongDesc(String longDesc) {
		this.longDesc = longDesc;
	}

	public BigDecimal getPrice() {
		return price;
	}

	public void setPrice(BigDecimal price) {
		this.price = price;
	}

	public String getCurriculum() {
		return curriculum;
	}

	public void setCurriculum(String curriculum) {
		this.curriculum = curriculum;
	}

	public String getBannerImageKey() {
		return bannerImageKey;
	}

	public void setBannerImageKey(String bannerImageKey) {
		this.bannerImageKey = bannerImageKey;
	}

	public String getCardImageKey() {
		return cardImageKey;
	}

	public void setCardImageKey(String cardImageKey) {
		this.cardImageKey = cardImageKey;
	}

	public CourseStatus getStatus() {
		return status;
	}

	public void setStatus(CourseStatus status) {
		this.status = status;
	}

	public Integer getTeacherId() {
		return teacherId;
	}

	public void setTeacherId(Integer teacherId) {
		this.teacherId = teacherId;
	}
    
    
    
}
