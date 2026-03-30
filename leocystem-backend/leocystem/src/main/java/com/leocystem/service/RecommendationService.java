package com.leocystem.service;

import com.leocystem.dto.RecommendationDTO;
import com.leocystem.entity.Course;
import com.leocystem.entity.Enrollment;
import com.leocystem.entity.User;
import com.leocystem.exception.UserNotFoundException;
import com.leocystem.repository.CourseRepository;
import com.leocystem.repository.EnrollmentRepository;
import com.leocystem.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RecommendationService {

    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;

    public List<RecommendationDTO> getRecommendations(String email) {

        // 1️⃣ Get user
        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new UserNotFoundException("User not found with email: " + email)
                );

        String background = user.getBackground();

        // 2️⃣ Get enrolled course IDs
        List<Enrollment> enrollments =
                enrollmentRepository.findByStudent_Id(user.getId());

        Set<Long> enrolledCourseIds =
                enrollments.stream()
                        .map(e -> e.getCourse().getId())
                        .collect(Collectors.toSet());

        // 3️⃣ Get all courses
        List<Course> courses = courseRepository.findAll();

        // 4️⃣ Filter courses
        return courses.stream()

                // Match background category
                .filter(course ->
                       course.getCategory() != null &&
                        background != null &&
                        course.getCategory().equalsIgnoreCase(background)
                )

                // Remove already enrolled courses
                .filter(course ->
                        !enrolledCourseIds.contains(course.getId())
                )

                // Convert to DTO
                .map(course ->
                        new RecommendationDTO(
                                course.getId(),
                                course.getTitle(),
                                course.getDescription(),
                                course.getCategory()
                        )
                )

                .toList();
    }
}