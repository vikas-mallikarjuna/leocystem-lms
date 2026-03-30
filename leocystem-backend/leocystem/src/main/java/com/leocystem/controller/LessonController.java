package com.leocystem.controller;

import com.leocystem.entity.Lesson;
import com.leocystem.entity.User;
import com.leocystem.repository.LessonRepository;
import com.leocystem.repository.UserRepository;
import com.leocystem.service.EnrollmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/lessons")
@RequiredArgsConstructor
public class LessonController {

    private final LessonRepository lessonRepository;
    private final EnrollmentService enrollmentService;
    private final UserRepository userRepository;

    @GetMapping("/course/{courseId}")
    public List<Lesson> getLessonsByCourse(
            @PathVariable Long courseId,
            org.springframework.security.core.Authentication authentication
    ) {
        // Get the logged-in user's email
        String email = authentication.getName();

        // Validate enrollment and check if not expired
        enrollmentService.validateEnrollmentAccess(email, courseId);

        // If validation passes, return the lessons
        return lessonRepository.findByCourse_Id(courseId);
    }
}