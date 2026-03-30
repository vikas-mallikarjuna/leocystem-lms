package com.leocystem.controller;

import com.leocystem.entity.Course;
import com.leocystem.repository.CourseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/courses")
@RequiredArgsConstructor
public class CourseController {

    private final CourseRepository courseRepository;

    @GetMapping
    public Page<Course> getAllCourses(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "6") int size
    ) {
        return courseRepository.findAll(PageRequest.of(page, size));
    }

   @GetMapping("/{id}")
public Course getCourseById(@PathVariable Long id) {

    Course course = courseRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Course not found"));

    return Course.builder()
            .id(course.getId())
            .title(course.getTitle())
            .description(course.getDescription())
            .category(course.getCategory())
            .videoUrl(course.getVideoUrl())
            .notes(course.getNotes())
            .build();
}

    @GetMapping("/search")
    public Page<Course> searchCourses(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "6") int size
    ) {
        return courseRepository.findByTitleContainingIgnoreCase(keyword, PageRequest.of(page, size));
    }
}