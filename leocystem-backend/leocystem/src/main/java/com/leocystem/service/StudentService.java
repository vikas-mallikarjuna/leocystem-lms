package com.leocystem.service;

import com.leocystem.entity.LessonProgress;
import com.leocystem.repository.LessonProgressRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class StudentService {

    private final LessonProgressRepository lessonProgressRepository;

    public StudentService(LessonProgressRepository lessonProgressRepository) {
        this.lessonProgressRepository = lessonProgressRepository;
    }

    public List<Long> getCompletedLessons(Long studentId, Long courseId) {

        List<LessonProgress> progressList =
                lessonProgressRepository.findByStudent_IdAndLesson_Course_Id(studentId, courseId);

        return progressList.stream()
                .map(p -> p.getLesson().getId())
                .toList();
    }
}