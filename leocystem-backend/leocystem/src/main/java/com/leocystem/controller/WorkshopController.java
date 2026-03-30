package com.leocystem.controller;

import com.leocystem.entity.Workshop;
import com.leocystem.entity.WorkshopEnrollment;
import com.leocystem.service.WorkshopService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class WorkshopController {

    private final WorkshopService workshopService;

    @GetMapping("/workshops")
    public List<Workshop> getAllWorkshops() {
        return workshopService.getAllWorkshops();
    }

    @GetMapping("/workshops/{id}")
    public Workshop getWorkshopById(@PathVariable Long id) {
        return workshopService.getWorkshopById(id);
    }

    @PostMapping("/workshops/enroll/{workshopId}")
    public ResponseEntity<?> enrollInWorkshop(
            @PathVariable Long workshopId,
            Authentication authentication
    ) {
        String email = authentication.getName();
        workshopService.enrollStudent(email, workshopId);
        return ResponseEntity.ok("{\"message\": \"Enrolled successfully\"}");
    }

    @GetMapping("/workshops/enrolled")
    public List<WorkshopEnrollment> getMyWorkshopEnrollments(Authentication authentication) {
        String email = authentication.getName();
        return workshopService.getStudentEnrollments(email);
    }
}
