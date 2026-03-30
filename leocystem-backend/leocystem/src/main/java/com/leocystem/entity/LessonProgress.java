package com.leocystem.entity;

import jakarta.persistence.*;

@Entity
public class LessonProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    private User student;

    @ManyToOne
    private Lesson lesson;

    private boolean completed;

    public LessonProgress() {}

    public LessonProgress(User student, Lesson lesson, boolean completed) {
        this.student = student;
        this.lesson = lesson;
        this.completed = completed;
    }

    public Long getId() {
        return id;
    }

    public User getStudent() {
        return student;
    }

    public Lesson getLesson() {
        return lesson;
    }

    public boolean isCompleted() {
        return completed;
    }

    public void setStudent(User student) {
        this.student = student;
    }

    public void setLesson(Lesson lesson) {
        this.lesson = lesson;
    }

    public void setCompleted(boolean completed) {
        this.completed = completed;
    }
}