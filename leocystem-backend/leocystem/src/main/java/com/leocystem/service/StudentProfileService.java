package com.leocystem.service;

import com.leocystem.dto.CourseAccessResponse;
import com.leocystem.entity.Enrollment;
import com.leocystem.entity.StudentProfile;
import com.leocystem.entity.User;
import com.leocystem.repository.EnrollmentRepository;
import com.leocystem.repository.StudentProfileRepository;
import com.leocystem.repository.UserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

@Service
public class StudentProfileService {

    @Autowired
    private StudentProfileRepository profileRepository;

    @Autowired
    private UserRepository userRepository;

    public boolean profileExists(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Optional<StudentProfile> profile = profileRepository.findByUser(user);

        return profile.isPresent();
    }

    @Autowired
    private EnrollmentRepository enrollmentRepository;

    public CourseAccessResponse getCourseAccess(Long userId, Long courseId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // ADMIN has unrestricted access to all courses
        if (com.leocystem.entity.Role.ADMIN.equals(user.getRole())) {
            return new CourseAccessResponse(
                    courseId,
                    null,
                    "UNLIMITED",
                    999,
                    "ADMIN_ACCESS"
            );
        }

        Enrollment enrollment = enrollmentRepository
                .findByStudent_IdAndCourse_Id(userId, courseId);

        if (enrollment == null) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not enrolled in this course"
            );
        }

        LocalDate today = LocalDate.now();
        LocalDate expiryDate = enrollment.getExpiryDate();

        long remainingDays = ChronoUnit.DAYS.between(today, expiryDate);

        String status = remainingDays >= 0 ? "ACTIVE" : "EXPIRED";

        return new CourseAccessResponse(
                enrollment.getCourse().getId(),
                enrollment.getCourse().getTitle(),
                expiryDate.toString(),
                remainingDays,
                status
        );
    }

}