package com.leocystem.service;

import com.leocystem.entity.User;
import com.leocystem.entity.Workshop;
import com.leocystem.entity.WorkshopEnrollment;
import com.leocystem.repository.UserRepository;
import com.leocystem.repository.WorkshopEnrollmentRepository;
import com.leocystem.repository.WorkshopRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class WorkshopService {

    private final WorkshopRepository workshopRepository;
    private final WorkshopEnrollmentRepository workshopEnrollmentRepository;
    private final UserRepository userRepository;

    public Workshop createWorkshop(String title, String videoUrl, Double price) {
        Workshop workshop = Workshop.builder()
                .title(title)
                .videoUrl(videoUrl)
                .price(price != null ? price : 99.0)
                .build();
        return workshopRepository.save(workshop);
    }

    public List<Workshop> getAllWorkshops() {
        return workshopRepository.findAll();
    }

    public Workshop getWorkshopById(Long id) {
        return workshopRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Workshop not found"));
    }

    public WorkshopEnrollment enrollStudent(String email, Long workshopId) {
        User student = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (workshopEnrollmentRepository.existsByStudent_IdAndWorkshop_Id(student.getId(), workshopId)) {
            throw new RuntimeException("Already enrolled in this workshop");
        }

        Workshop workshop = workshopRepository.findById(workshopId)
                .orElseThrow(() -> new RuntimeException("Workshop not found"));

        WorkshopEnrollment enrollment = WorkshopEnrollment.builder()
                .student(student)
                .workshop(workshop)
                .enrollmentDate(LocalDate.now())
                .build();

        return workshopEnrollmentRepository.save(enrollment);
    }

    public boolean isEnrolled(String email, Long workshopId) {
        User student = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // ADMIN has unrestricted access to all workshops
        if (student.getRole() == com.leocystem.entity.Role.ADMIN) {
            return true;
        }

        return workshopEnrollmentRepository.existsByStudent_IdAndWorkshop_Id(student.getId(), workshopId);
    }

    public List<WorkshopEnrollment> getStudentEnrollments(String email) {
        User student = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return workshopEnrollmentRepository.findByStudent_Id(student.getId());
    }

    public void deleteWorkshop(Long id) {
        workshopRepository.deleteById(id);
    }
}
