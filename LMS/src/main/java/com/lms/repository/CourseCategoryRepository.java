package com.lms.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;


import com.lms.entity.CourseCategory;


public interface CourseCategoryRepository extends JpaRepository<CourseCategory, Long>{
	 Optional<CourseCategory> findByName(String name);
	    boolean existsByName(String name);
}
