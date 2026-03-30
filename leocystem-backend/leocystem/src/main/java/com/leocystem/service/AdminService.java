package com.leocystem.service;

import com.leocystem.dto.LessonRequest;
import com.leocystem.entity.Course;
import com.leocystem.entity.Lesson;
import com.leocystem.repository.CourseRepository;
import com.leocystem.repository.LessonRepository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class AdminService {

    private final LessonRepository lessonRepository;
    private final CourseRepository courseRepository;

    public AdminService(LessonRepository lessonRepository,
                        CourseRepository courseRepository) {
        this.lessonRepository = lessonRepository;
        this.courseRepository = courseRepository;
    }

    public void createLesson(LessonRequest request) {

        // Find course
        Course course = courseRepository
                .findById(request.getCourseId())
                .orElseThrow(() -> new RuntimeException("Course not found"));

        // Auto-assign orderIndex = max + 1
        List<Lesson> existingLessons = lessonRepository.findByCourse_Id(request.getCourseId());
        int maxOrder = existingLessons.stream()
                .filter(l -> l.getOrderIndex() != null)
                .mapToInt(Lesson::getOrderIndex)
                .max()
                .orElse(0);

        // Create lesson
        Lesson lesson = new Lesson();

        lesson.setTitle(request.getTitle());
        lesson.setContent(request.getContent());
        lesson.setVideoUrl(request.getVideoUrl());
        lesson.setCourse(course);
        lesson.setOrderIndex(maxOrder + 1);
        lesson.setEstimatedMinutes(request.getEstimatedMinutes());

        // Save lesson
        lessonRepository.save(lesson);
    }
   
public List<Lesson> getLessonsByCourse(Long courseId) {

    return lessonRepository.findByCourse_Id(courseId);

}

public void deleteLesson(Long lessonId) {

    lessonRepository.deleteById(lessonId);

}
}