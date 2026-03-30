package com.leocystem.exception;

public class EnrollmentExpiredException extends RuntimeException {

    public EnrollmentExpiredException(String message) {
        super(message);
    }
}