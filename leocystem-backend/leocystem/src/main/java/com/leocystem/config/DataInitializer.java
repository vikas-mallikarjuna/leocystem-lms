package com.leocystem.config;

import com.leocystem.entity.*;
import com.leocystem.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDate;
import java.util.List;

@Configuration
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final WorkshopRepository workshopRepository;
    private final WorkshopEnrollmentRepository workshopEnrollmentRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return;
        }
        seedData();
    }

    public void seedData() {
        // ===== ADMIN =====
        User admin = User.builder()
                .email("admin@leo.com")
                .password(passwordEncoder.encode("admin123"))
                .fullName("Admin User")
                .background("BCA")
                .role(Role.ADMIN)
                .build();

        // ===== STUDENT =====
        User student = User.builder()
                .email("student@leo.com")
                .password(passwordEncoder.encode("student123"))
                .fullName("Vikas Student")
                .background("BCom")
                .role(Role.STUDENT)
                .build();

        userRepository.saveAll(List.of(admin, student));

        // ===== COURSES =====
        Course javaCourse = Course.builder()
                .title("Java Masterclass")
                .description("Complete Java Programming")
                .category("Programming")
                .build();

        Course tallyCourse = Course.builder()
                .title("Tally Mastery")
                .description("Complete Accounting Course")
                .category("Accounting")
                .build();

        courseRepository.saveAll(List.of(javaCourse, tallyCourse));

        // ===== ENROLLMENT =====
        Enrollment enrollment = Enrollment.builder()
                .student(student)
                .course(javaCourse)
                .enrollmentDate(LocalDate.now())
                .expiryDate(LocalDate.now().plusMonths(6))
                .build();

        enrollmentRepository.save(enrollment);

        // ===== WORKSHOPS =====
        Workshop workshop = Workshop.builder()
                .title("Excel Workshop for Beginners")
                .videoUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ")
                .price(99.0)
                .build();

        workshopRepository.save(workshop);

        System.out.println("🚀 Dummy Data Loaded Successfully");
    }
}
