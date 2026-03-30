package com.leocystem.service;

import com.leocystem.dto.StudentDashboardDTO;
import com.leocystem.entity.Course;
import com.leocystem.entity.Enrollment;
import com.leocystem.entity.User;
import com.leocystem.exception.*;
import com.leocystem.repository.CourseRepository;
import com.leocystem.repository.EnrollmentRepository;
import com.leocystem.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
public class EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;
    private final CourseRepository courseRepository;
    private final UserRepository userRepository;

    

    public Enrollment enrollStudent(String email, Long courseId) {

User student = userRepository.findByEmail(email)
        .orElseThrow(() ->
                new UserNotFoundException("Student not found with email: " + email)
        );

if (enrollmentRepository.existsByStudent_IdAndCourse_Id(student.getId(), courseId)) {
            throw new AlreadyEnrolledException(
                    "You are already enrolled in this course"
            );
        }

        Course course = courseRepository.findById(courseId)
                .orElseThrow(() ->
                        new CourseNotFoundException("Course not found with id: " + courseId)
                );

        LocalDate today = LocalDate.now();
        LocalDate expiry = today.plusMonths(2);

        Enrollment enrollment = Enrollment.builder()
                .student(student)
                .course(course)
                .enrollmentDate(today)
                .expiryDate(expiry)
                .build();

        return enrollmentRepository.save(enrollment);
    }

    public List<Enrollment> getStudentEnrollments(String email) {

        User student = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new UserNotFoundException("Student not found with email: " + email)
                );

        return enrollmentRepository.findByStudent_Id(student.getId());
    }

    public void validateEnrollmentAccess(String email, Long courseId) {

        User student = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new UserNotFoundException("Student not found with email: " + email)
                );

        // ADMIN has unrestricted access - skip enrollment validation
        if (com.leocystem.entity.Role.ADMIN.equals(student.getRole())) {
            return;
        }

        Enrollment enrollment = enrollmentRepository
                .findByStudent_Id(student.getId())
                .stream()
                .filter(e -> e.getCourse().getId().equals(courseId))
                .findFirst()
                .orElseThrow(() ->
                        new EnrollmentNotFoundException(
                                "You are not enrolled in this course"
                        )
                );

        if (LocalDate.now().isAfter(enrollment.getExpiryDate())) {
            throw new EnrollmentExpiredException(
                    "Your enrollment has expired for this course"
            );
        }
    }

    public List<StudentDashboardDTO> getStudentDashboard(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new UserNotFoundException("User not found with email: " + email)
                );

        List<Enrollment> enrollments =
                enrollmentRepository.findByStudent_Id(user.getId());

        return enrollments.stream().map(enrollment -> {

            boolean isExpired =
                    enrollment.getExpiryDate().isBefore(LocalDate.now());

            long remainingDays = 0;

            if (!isExpired) {
                remainingDays = ChronoUnit.DAYS.between(
                        LocalDate.now(),
                        enrollment.getExpiryDate()
                );
            }

            return new StudentDashboardDTO(
                    enrollment.getCourse().getId(),
                    enrollment.getCourse().getTitle(),
                    enrollment.getCourse().getDescription(),
                    isExpired ? "EXPIRED" : "ACTIVE",
                    remainingDays
            );

            

        }).toList();
    }

     public List<Long> getEnrolledCourseIds(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return enrollmentRepository.findByStudent_Id(user.getId())
                .stream()
                .map(enrollment -> enrollment.getCourse().getId())
                .toList();
    }

    
}
