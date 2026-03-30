package com.leocystem.repository;

import com.leocystem.entity.Course;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CourseRepository extends JpaRepository<Course, Long> {

    List<Course> findByCategory(String category);

    Page<Course> findByTitleContainingIgnoreCase(String keyword, Pageable pageable);
}
