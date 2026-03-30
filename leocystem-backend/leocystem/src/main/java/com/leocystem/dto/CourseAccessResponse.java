package com.leocystem.dto;

public class CourseAccessResponse {

    private Long courseId;
    private String courseTitle;
    private String expiryDate;
    private long remainingDays;
    private String status;

    public CourseAccessResponse(Long courseId, String courseTitle, String expiryDate, long remainingDays, String status) {
        this.courseId = courseId;
        this.courseTitle = courseTitle;
        this.expiryDate = expiryDate;
        this.remainingDays = remainingDays;
        this.status = status;
    }

    public Long getCourseId() {
        return courseId;
    }

    public String getCourseTitle() {
        return courseTitle;
    }

    public String getExpiryDate() {
        return expiryDate;
    }

    public long getRemainingDays() {
        return remainingDays;
    }

    public String getStatus() {
        return status;
    }
}