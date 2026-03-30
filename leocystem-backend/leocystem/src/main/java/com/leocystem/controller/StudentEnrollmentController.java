package com.leocystem.controller;

import com.leocystem.dto.EnrollmentResponse;

import com.leocystem.service.EnrollmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/student/enrollments")
@RequiredArgsConstructor
public class StudentEnrollmentController {

    private final EnrollmentService enrollmentService;

    @PostMapping("/{courseId}")
public EnrollmentResponse enroll(@PathVariable Long courseId,
                                 Authentication authentication) {

    String email = authentication.getName();
    var enrollment = enrollmentService.enrollStudent(email, courseId);

    return EnrollmentResponse.builder()
            .enrollmentId(enrollment.getId())
            .courseTitle(enrollment.getCourse().getTitle())
            .category(enrollment.getCourse().getCategory())
            .enrollmentDate(enrollment.getEnrollmentDate())
            .expiryDate(enrollment.getExpiryDate())
            .build();
}

    @GetMapping
public List<EnrollmentResponse> getMyEnrollments(Authentication authentication) {

    String email = authentication.getName();

    return enrollmentService.getStudentEnrollments(email)
            .stream()
            .map(enrollment -> EnrollmentResponse.builder()
                    .enrollmentId(enrollment.getId())
                    .courseTitle(enrollment.getCourse().getTitle())
                    .category(enrollment.getCourse().getCategory())
                    .enrollmentDate(enrollment.getEnrollmentDate())
                    .expiryDate(enrollment.getExpiryDate())
                    .build()
            )
            .toList();
}
}