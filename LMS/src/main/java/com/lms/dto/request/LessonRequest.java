package com.lms.dto.request;



import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LessonRequest {

    @NotBlank(message = "Lesson name is required")
    @Size(max = 200, message = "Name must not exceed 200 characters")
    private String name;

    private String description;

    @Size(max = 255, message = "Video object key must not exceed 255 characters")
    private String videoObjectKey;

    @Size(max = 255, message = "Notes object key must not exceed 255 characters")
    private String notesObjectKey;

    @NotNull(message = "Sequence number is required")
    @Min(value = 1, message = "Sequence number must be at least 1")
    private Integer sequenceNo;

    @Min(value = 0, message = "Duration must be zero or positive")
    private Integer durationMinutes;

    private Boolean isFree;
}
