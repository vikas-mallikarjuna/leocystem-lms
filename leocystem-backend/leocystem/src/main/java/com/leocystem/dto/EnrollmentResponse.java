package com.leocystem.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;

@Data
@Builder
public class EnrollmentResponse {

    private Long enrollmentId;
    private String courseTitle;
    private String category;
    private LocalDate enrollmentDate;
    private LocalDate expiryDate;
}