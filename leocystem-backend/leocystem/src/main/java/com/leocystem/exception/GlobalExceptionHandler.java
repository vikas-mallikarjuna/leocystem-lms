package com.leocystem.exception;

import com.leocystem.dto.ErrorResponse;
import com.leocystem.dto.ValidationErrorResponse;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.security.access.AccessDeniedException;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.stream.Collectors;

@RestControllerAdvice
public class GlobalExceptionHandler {

    // === Validation Errors ===

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ValidationErrorResponse> handleValidationErrors(
            MethodArgumentNotValidException ex,
            HttpServletRequest request) {

        // Build field-wise error map
        Map<String, String> fieldErrors = new HashMap<>();
        String message = "Validation failed";

        for (var error : ex.getBindingResult().getFieldErrors()) {
            fieldErrors.put(error.getField(), error.getDefaultMessage());
        }

        // If no field errors, check for global errors
        if (fieldErrors.isEmpty()) {
            for (var error : ex.getBindingResult().getGlobalErrors()) {
                fieldErrors.put(error.getObjectName(), error.getDefaultMessage());
            }
        }

        ValidationErrorResponse response = ValidationErrorResponse.builder()
                .timestamp(LocalDateTime.now())
                .status(HttpStatus.BAD_REQUEST.value())
                .error(HttpStatus.BAD_REQUEST.getReasonPhrase())
                .message(message)
                .path(request.getRequestURI())
                .fieldErrors(fieldErrors)
                .build();

        return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
    }

    // === Constraint Violation Errors (e.g., @PathVariable validation) ===

    @ExceptionHandler(jakarta.validation.ConstraintViolationException.class)
    public ResponseEntity<ValidationErrorResponse> handleConstraintViolation(
            jakarta.validation.ConstraintViolationException ex,
            HttpServletRequest request) {

        Map<String, String> fieldErrors = new HashMap<>();

        for (var violation : ex.getConstraintViolations()) {
            String field = violation.getPropertyPath().toString();
            // Extract simple field name from path like "createCourse.title"
            if (field.contains(".")) {
                field = field.substring(field.lastIndexOf('.') + 1);
            }
            fieldErrors.put(field, violation.getMessage());
        }

        ValidationErrorResponse response = ValidationErrorResponse.builder()
                .timestamp(LocalDateTime.now())
                .status(HttpStatus.BAD_REQUEST.value())
                .error(HttpStatus.BAD_REQUEST.getReasonPhrase())
                .message("Validation failed")
                .path(request.getRequestURI())
                .fieldErrors(fieldErrors)
                .build();

        return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
    }

    // === Custom Exceptions ===

    @ExceptionHandler(UserNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleUserNotFound(
            UserNotFoundException ex,
            HttpServletRequest request) {

        return buildErrorResponse(ex.getMessage(), HttpStatus.NOT_FOUND, request);
    }

    @ExceptionHandler(CourseNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleCourseNotFound(
            CourseNotFoundException ex,
            HttpServletRequest request) {

        return buildErrorResponse(ex.getMessage(), HttpStatus.NOT_FOUND, request);
    }

    @ExceptionHandler(EnrollmentExpiredException.class)
    public ResponseEntity<ErrorResponse> handleExpired(
            EnrollmentExpiredException ex,
            HttpServletRequest request) {

        return buildErrorResponse(ex.getMessage(), HttpStatus.FORBIDDEN, request);
    }

    @ExceptionHandler(AlreadyEnrolledException.class)
    public ResponseEntity<ErrorResponse> handleAlreadyEnrolled(
            AlreadyEnrolledException ex,
            HttpServletRequest request) {

        return buildErrorResponse(ex.getMessage(), HttpStatus.CONFLICT, request);
    }

    @ExceptionHandler(EnrollmentNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleNotEnrolled(
            EnrollmentNotFoundException ex,
            HttpServletRequest request) {

        return buildErrorResponse(
                ex.getMessage(),
                HttpStatus.FORBIDDEN,
                request
        );
    }

    // === Spring Exceptions ===

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<ErrorResponse> handleResponseStatusException(
            ResponseStatusException ex,
            HttpServletRequest request) {

        return buildErrorResponse(
                ex.getReason(),
                HttpStatus.valueOf(ex.getStatusCode().value()),
                request
        );
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ErrorResponse> handleAccessDenied(
            AccessDeniedException ex,
            HttpServletRequest request) {

        return buildErrorResponse(
                "Access denied. You don't have permission to access this resource.",
                HttpStatus.FORBIDDEN,
                request
        );
    }

    // === Validation Errors (400) ===

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ErrorResponse> handleIllegalArgument(
            IllegalArgumentException ex,
            HttpServletRequest request) {

        return buildErrorResponse(
                ex.getMessage(),
                HttpStatus.BAD_REQUEST,
                request
        );
    }

    // === Business Logic Errors - Specific RuntimeException Messages ===

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<ErrorResponse> handleRuntimeException(
            RuntimeException ex,
            HttpServletRequest request) {

        String message = ex.getMessage();

        // User not found - 404
        if (message != null && message.contains("User not found")) {
            return buildErrorResponse(message, HttpStatus.NOT_FOUND, request);
        }

        // Invalid password - 401 Unauthorized
        if (message != null && message.contains("Invalid password")) {
            return buildErrorResponse("Invalid email or password", HttpStatus.UNAUTHORIZED, request);
        }

        // Email already exists - 409 Conflict
        if (message != null && message.contains("Email already exists")) {
            return buildErrorResponse(message, HttpStatus.CONFLICT, request);
        }

        // Course not found - 404
        if (message != null && message.contains("Course not found")) {
            return buildErrorResponse(message, HttpStatus.NOT_FOUND, request);
        }

        // Lesson not found - 404
        if (message != null && message.contains("Lesson not found")) {
            return buildErrorResponse(message, HttpStatus.NOT_FOUND, request);
        }

        // Already enrolled in workshop - 409
        if (message != null && message.contains("Already enrolled")) {
            return buildErrorResponse(message, HttpStatus.CONFLICT, request);
        }

        // Log the error for debugging (for unexpected errors)
        ex.printStackTrace();

        return buildErrorResponse(
                "An unexpected error occurred. Please try again later.",
                HttpStatus.INTERNAL_SERVER_ERROR,
                request
        );
    }

    // === Catch-all for any other unexpected exceptions ===

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGenericException(
            Exception ex,
            HttpServletRequest request) {

        // Log the error for debugging
        ex.printStackTrace();

        return buildErrorResponse(
                "An unexpected error occurred. Please contact support.",
                HttpStatus.INTERNAL_SERVER_ERROR,
                request
        );
    }

    // === Helper Method ===

    private ResponseEntity<ErrorResponse> buildErrorResponse(
            String message,
            HttpStatus status,
            HttpServletRequest request) {

        ErrorResponse error = new ErrorResponse(
                LocalDateTime.now(),
                status.value(),
                status.getReasonPhrase(),
                message,
                request.getRequestURI()
        );

        return new ResponseEntity<>(error, status);
    }
}
