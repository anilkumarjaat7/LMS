package com.lms.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class CategoryRequest {

    @NotBlank(message = "Category name is required")
    @Size(max = 100, message = "Name must not exceed 100 characters")
    private String name;

    @Size(max = 150, message = "Title must not exceed 150 characters")
    private String title;

    private String description;

    @Size(max = 255, message = "Category icon key must not exceed 255 characters")
    private String categoryIconKey;

    
    
	public CategoryRequest() {
		super();
	}



	public CategoryRequest(String name, String title, String description, String categoryIconKey) {
		super();
		this.name = name;
		this.title = title;
		this.description = description;
		this.categoryIconKey = categoryIconKey;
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



	public String getDescription() {
		return description;
	}



	public void setDescription(String description) {
		this.description = description;
	}



	public String getCategoryIconKey() {
		return categoryIconKey;
	}

	public void setCategoryIconKey(String categoryIconKey) {
		this.categoryIconKey = categoryIconKey;
	}
	
	
	
    
    
    
}
