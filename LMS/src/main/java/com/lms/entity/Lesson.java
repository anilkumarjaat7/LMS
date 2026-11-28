package com.lms.entity;


import jakarta.persistence.*;


import java.time.LocalDateTime;

@Entity
@Table(name = "lessons")
public class Lesson {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "module_id", nullable = false)
    private CourseModule module;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "video_url", length = 500)
    private String videoUrl;

    @Column(name = "video_public_id", length = 255)
    private String videoPublicId;

    @Column(name = "notes_url", length = 500)
    private String notesUrl;

    @Column(name = "notes_public_id", length = 255)
    private String notesPublicId;

    @Column(name = "sequence_no", nullable = false)
    private Integer sequenceNo = 1;

    @Column(name = "duration_minutes")
    private Integer durationMinutes;

    @Column(name = "is_free", nullable = false)
    private Boolean isFree = false;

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
    
    
    
    

	public Lesson() {
		super();
	}

	public Lesson(Long id, CourseModule module, String name, String description, String videoUrl, String videoPublicId,
			String notesUrl, String notesPublicId, Integer sequenceNo, Integer durationMinutes, Boolean isFree,
			LocalDateTime createdAt, LocalDateTime updatedAt) {
		super();
		this.id = id;
		this.module = module;
		this.name = name;
		this.description = description;
		this.videoUrl = videoUrl;
		this.videoPublicId = videoPublicId;
		this.notesUrl = notesUrl;
		this.notesPublicId = notesPublicId;
		this.sequenceNo = sequenceNo;
		this.durationMinutes = durationMinutes;
		this.isFree = isFree;
		this.createdAt = createdAt;
		this.updatedAt = updatedAt;
	}

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public CourseModule getModule() {
		return module;
	}

	public void setModule(CourseModule module) {
		this.module = module;
	}

	public String getName() {
		return name;
	}

	public void setName(String name) {
		this.name = name;
	}

	public String getDescription() {
		return description;
	}

	public void setDescription(String description) {
		this.description = description;
	}

	public String getVideoUrl() {
		return videoUrl;
	}

	public void setVideoUrl(String videoUrl) {
		this.videoUrl = videoUrl;
	}

	public String getVideoPublicId() {
		return videoPublicId;
	}

	public void setVideoPublicId(String videoPublicId) {
		this.videoPublicId = videoPublicId;
	}

	public String getNotesUrl() {
		return notesUrl;
	}

	public void setNotesUrl(String notesUrl) {
		this.notesUrl = notesUrl;
	}

	public String getNotesPublicId() {
		return notesPublicId;
	}

	public void setNotesPublicId(String notesPublicId) {
		this.notesPublicId = notesPublicId;
	}

	public Integer getSequenceNo() {
		return sequenceNo;
	}

	public void setSequenceNo(Integer sequenceNo) {
		this.sequenceNo = sequenceNo;
	}

	public Integer getDurationMinutes() {
		return durationMinutes;
	}

	public void setDurationMinutes(Integer durationMinutes) {
		this.durationMinutes = durationMinutes;
	}

	public Boolean getIsFree() {
		return isFree;
	}

	public void setIsFree(Boolean isFree) {
		this.isFree = isFree;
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
    
    
}
