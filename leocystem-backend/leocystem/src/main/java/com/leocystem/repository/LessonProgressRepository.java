package com.leocystem.repository;

import com.leocystem.entity.LessonProgress;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;


public interface LessonProgressRepository extends JpaRepository<LessonProgress, Long> {

    List<LessonProgress> findByStudent_IdAndLesson_Course_Id(Long studentId, Long courseId);

    LessonProgress findByStudent_IdAndLesson_Id(Long studentId, Long lessonId);
}




