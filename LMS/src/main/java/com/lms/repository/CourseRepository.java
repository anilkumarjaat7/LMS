package com.lms.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.lms.entity.Course;
import com.lms.enums.CourseStatus;

public interface CourseRepository extends JpaRepository<Course, Long> {
	
	java.util.List<Course> findAllByOrderByCreatedAtDesc();
	java.util.List<Course> findByStatusOrderByCreatedAtDesc(CourseStatus status);
	boolean existsByTeacher_Id(Integer teacherId);
	boolean existsByCategory_Id(Long categoryId);

}
