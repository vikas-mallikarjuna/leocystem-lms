package com.leocystem.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class RecommendationDTO {

    private Long courseId;
    private String title;
    private String description;
    private String category;
}