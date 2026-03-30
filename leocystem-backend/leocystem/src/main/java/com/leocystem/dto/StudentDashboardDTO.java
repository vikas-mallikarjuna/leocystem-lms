package com.leocystem.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class StudentDashboardDTO {

    private Long courseId;
    private String courseTitle;
    private String courseDescription;
    private String status; // ACTIVE or EXPIRED
    private long remainingDays;
}