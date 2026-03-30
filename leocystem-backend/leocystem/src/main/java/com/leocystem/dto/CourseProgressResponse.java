package com.leocystem.dto;

public class CourseProgressResponse {

    private Long courseId;
    private int totalLessons;
    private int completedLessons;
    private int percentComplete;
    private NextLessonInfo nextLesson;
    private Long lastViewedLessonId;

    public CourseProgressResponse() {}

    public CourseProgressResponse(Long courseId, int totalLessons, int completedLessons,
                                   NextLessonInfo nextLesson, Long lastViewedLessonId) {
        this.courseId = courseId;
        this.totalLessons = totalLessons;
        this.completedLessons = completedLessons;
        this.percentComplete = totalLessons > 0 ? (completedLessons * 100) / totalLessons : 0;
        this.nextLesson = nextLesson;
        this.lastViewedLessonId = lastViewedLessonId;
    }

    public Long getCourseId() {
        return courseId;
    }

    public int getTotalLessons() {
        return totalLessons;
    }

    public int getCompletedLessons() {
        return completedLessons;
    }

    public int getPercentComplete() {
        return percentComplete;
    }

    public NextLessonInfo getNextLesson() {
        return nextLesson;
    }

    public Long getLastViewedLessonId() {
        return lastViewedLessonId;
    }

    public static class NextLessonInfo {
        private Long id;
        private String title;

        public NextLessonInfo() {}

        public NextLessonInfo(Long id, String title) {
            this.id = id;
            this.title = title;
        }

        public Long getId() {
            return id;
        }

        public String getTitle() {
            return title;
        }
    }
}
