package com.leocystem.repository;

import com.leocystem.entity.Enrollment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {

    List<Enrollment> findByStudent_Id(Long studentId);
     
    boolean existsByStudent_IdAndCourse_Id(Long studentId, Long courseId);

    Enrollment findByStudent_IdAndCourse_Id(Long studentId, Long courseId);
}