package com.leocystem.repository;

import com.leocystem.entity.WorkshopEnrollment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface WorkshopEnrollmentRepository extends JpaRepository<WorkshopEnrollment, Long> {

    boolean existsByStudent_IdAndWorkshop_Id(Long studentId, Long workshopId);

    List<WorkshopEnrollment> findByStudent_Id(Long studentId);
}
