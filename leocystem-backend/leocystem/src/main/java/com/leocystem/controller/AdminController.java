package com.leocystem.controller;

import com.leocystem.dto.LessonRequest;
import com.leocystem.entity.Lesson;
import com.leocystem.repository.CourseRepository;
import com.leocystem.repository.EnrollmentRepository;
import com.leocystem.repository.UserRepository;
import com.leocystem.service.AdminService;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;
    private final CourseRepository courseRepository;
    private final UserRepository userRepository;
    private final EnrollmentRepository enrollmentRepository;

    public AdminController(AdminService adminService, CourseRepository courseRepository,
                           UserRepository userRepository, EnrollmentRepository enrollmentRepository) {
        this.adminService = adminService;
        this.courseRepository = courseRepository;
        this.userRepository = userRepository;
        this.enrollmentRepository = enrollmentRepository;
    }

    @GetMapping("/dashboard")
    public String adminDashboard() {
        return "Welcome Admin Dashboard";
    }

    @GetMapping("/users/count")
    public long getUserCount() {
        return userRepository.count();
    }

    @GetMapping("/enrollments/count")
    public long getEnrollmentCount() {
        return enrollmentRepository.count();
    }

    @PostMapping("/lessons")
    public String createLesson(@RequestBody LessonRequest request) {
        adminService.createLesson(request);
        return "Lesson created successfully";
    }

    @GetMapping("/lessons/{courseId}")
    public List<Lesson> getLessons(@PathVariable Long courseId) {
        return adminService.getLessonsByCourse(courseId);
    }

    @DeleteMapping("/lessons/{lessonId}")
    public String deleteLesson(@PathVariable Long lessonId) {
        adminService.deleteLesson(lessonId);
        return "Lesson deleted successfully";
    }
}