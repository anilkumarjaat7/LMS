package com.lms.dto.request;



import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;



public class CourseModuleRequest {

    @NotBlank(message = "Module name is required")
    @Size(max = 150, message = "Name must not exceed 150 characters")
    private String name;

    @Size(max = 255, message = "Module icon key must not exceed 255 characters")
    private String moduleIconKey;

    @NotNull(message = "Sequence number is required")
    @Min(value = 1, message = "Sequence number must be at least 1")
    private Integer sequenceNo;
    
    
    

	public CourseModuleRequest(
			@NotBlank(message = "Module name is required") @Size(max = 150, message = "Name must not exceed 150 characters") String name,
			@Size(max = 255, message = "Module icon key must not exceed 255 characters") String moduleIconKey,
			@NotNull(message = "Sequence number is required") @Min(value = 1, message = "Sequence number must be at least 1") Integer sequenceNo) {
		super();
		this.name = name;
		this.moduleIconKey = moduleIconKey;
		this.sequenceNo = sequenceNo;
	}

	
	
	public CourseModuleRequest() {
		super();
	}



	public String getName() {
		return name;
	}

	public void setName(String name) {
		this.name = name;
	}

	public String getModuleIconKey() {
		return moduleIconKey;
	}

	public void setModuleIconKey(String moduleIconKey) {
		this.moduleIconKey = moduleIconKey;
	}

	public Integer getSequenceNo() {
		return sequenceNo;
	}

	public void setSequenceNo(Integer sequenceNo) {
		this.sequenceNo = sequenceNo;
	}
    
    
    
}

