package com.lms.repository;


import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.lms.entity.User;
import com.lms.enums.Role;

@Repository
public interface UserRepository extends JpaRepository<User, Integer>{

	public Optional<User> findByEmail(String email);
	
    public boolean existsByEmail(String email);
	
	public boolean existsByUsername(String username);
	
	Page<User> findByRole(Role role, Pageable pageable);
	
	
}



