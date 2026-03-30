package com.leocystem.controller;

import com.leocystem.service.StudentProfileService;

import org.springframework.beans.factory.annotation.Autowired;

import com.leocystem.dto.CourseAccessResponse;
import com.leocystem.dto.CourseProgressResponse;
import com.leocystem.service.EnrollmentService;
import com.leocystem.service.RecommendationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

import com.leocystem.entity.Lesson;
import com.leocystem.entity.LessonProgress;
import com.leocystem.entity.User;
import com.leocystem.repository.UserRepository;

import com.leocystem.repository.LessonRepository;
import com.leocystem.repository.LessonProgressRepository;
import com.leocystem.service.StudentService;



@RestController
@RequestMapping("/api/student")
@RequiredArgsConstructor



public class StudentController {

    private final EnrollmentService enrollmentService;
    private final RecommendationService recommendationService;
    @Autowired
    private StudentProfileService studentProfileService;
     private final StudentService studentService;

    // DASHBOARD
    @GetMapping("/dashboard")
    public ResponseEntity<?> getDashboard(Authentication authentication) {

        System.out.println("STUDENT DASHBOARD CONTROLLER HIT");

        String email = authentication.getName();

        return ResponseEntity.ok(
                enrollmentService.getStudentDashboard(email)
        );
    }

    // RECOMMENDATIONS
    @GetMapping("/recommendations")
    public ResponseEntity<?> getRecommendations(Authentication authentication) {

        System.out.println("RECOMMENDATION CONTROLLER HIT");

        String email = authentication.getName();

        return ResponseEntity.ok(
             recommendationService.getRecommendations(email)
        );
    }
    @GetMapping("/profile/check")
    public boolean checkProfile(Authentication authentication) {

        String email = authentication.getName();

        return studentProfileService.profileExists(email);
    }

    @PostMapping("/payment/{courseId}")
public String simulatePayment(
        @PathVariable Long courseId,
        Authentication authentication
) {

    String email = authentication.getName();

    enrollmentService.enrollStudent(email, courseId);

    return "Payment successful. Course enrolled.";
}

    @PostMapping("/enroll/{courseId}")
    public ResponseEntity<?> enrollCourse(
            @PathVariable Long courseId,
            Authentication authentication
    ) {
        String email = authentication.getName();
        enrollmentService.enrollStudent(email, courseId);
        return ResponseEntity.ok("{\"message\": \"Enrolled successfully\"}");
    }
@Autowired
private UserRepository userRepository;

@GetMapping("/enrolled-courses")
public List<Long> getEnrolledCourses(Authentication authentication) {

    String email = authentication.getName();

    return enrollmentService.getEnrolledCourseIds(email);
}

@GetMapping("/access/{courseId}")
public ResponseEntity<?> accessCourse(
        @PathVariable Long courseId,
        Authentication authentication
) {

    User student = userRepository
            .findByEmail(authentication.getName())
            .orElseThrow(() -> new RuntimeException("User not found"));

    CourseAccessResponse response =
            studentProfileService.getCourseAccess(student.getId(), courseId);

    return ResponseEntity.ok(response);
}
@Autowired
private LessonRepository lessonRepository;

@Autowired
private LessonProgressRepository lessonProgressRepository;

    @PostMapping("/lesson/{lessonId}/complete")
public ResponseEntity<?> completeLesson(
        @PathVariable Long lessonId,
        Authentication authentication
) {

    User student = userRepository
            .findByEmail(authentication.getName())
            .orElseThrow(() -> new RuntimeException("User not found"));

    Lesson lesson = lessonRepository
            .findById(lessonId)
            .orElseThrow(() -> new RuntimeException("Lesson not found"));

    LessonProgress existing = lessonProgressRepository
            .findByStudent_IdAndLesson_Id(student.getId(), lessonId);

    if (existing != null) {
        return ResponseEntity.ok("Lesson already completed");
    }

    LessonProgress progress = new LessonProgress();
    progress.setStudent(student);
    progress.setLesson(lesson);
    progress.setCompleted(true);

    lessonProgressRepository.save(progress);

    return ResponseEntity.ok("Lesson marked as completed");
}

@GetMapping("/progress/{courseId}")
public List<Long> getLessonProgress(@PathVariable Long courseId,
                                    Authentication authentication) {

    String email = authentication.getName();

    User student = userRepository.findByEmail(email)
            .orElseThrow();

    return studentService.getCompletedLessons(student.getId(), courseId);
}

@GetMapping("/course-progress/{courseId}")
public ResponseEntity<?> getCourseProgress(@PathVariable Long courseId,
                                          Authentication authentication) {
    String email = authentication.getName();
    User student = userRepository.findByEmail(email).orElseThrow();

    List<Lesson> allLessons = lessonRepository.findByCourse_Id(courseId);
    List<Long> completedIds = studentService.getCompletedLessons(student.getId(), courseId);

    int total = allLessons.size();
    int completed = completedIds.size();

    // Determine next unlocked lesson
    CourseProgressResponse.NextLessonInfo nextLesson = null;
    Long lastViewedId = null;

    if (total > 0) {
        // Sort by orderIndex if available, else by id
        List<Lesson> sorted = allLessons.stream()
                .sorted((a, b) -> {
                    Integer ai = a.getOrderIndex();
                    Integer bi = b.getOrderIndex();
                    if (ai == null && bi == null) return a.getId().compareTo(b.getId());
                    if (ai == null) return 1;
                    if (bi == null) return -1;
                    return ai.compareTo(bi);
                })
                .toList();

        // Find first uncompleted lesson
        for (Lesson lesson : sorted) {
            if (!completedIds.contains(lesson.getId())) {
                nextLesson = new CourseProgressResponse.NextLessonInfo(lesson.getId(), lesson.getTitle());
                break;
            }
        }

        // Last viewed = last completed or first lesson
        if (!completedIds.isEmpty()) {
            Long lastCompleted = completedIds.get(completedIds.size() - 1);
            lastViewedId = lastCompleted;
        } else {
            lastViewedId = sorted.get(0).getId();
        }
    }

    CourseProgressResponse response = new CourseProgressResponse(
            courseId, total, completed, nextLesson, lastViewedId);

    return ResponseEntity.ok(response);
}

}