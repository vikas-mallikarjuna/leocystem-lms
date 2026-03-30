package com.leocystem.controller;

import com.leocystem.dto.AuthResponse;
import com.leocystem.dto.LoginRequest;
import com.leocystem.dto.RegisterRequest;
import com.leocystem.dto.UserResponse;

import com.leocystem.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.leocystem.security.JwtUtil;



@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserService userService;
    private final JwtUtil jwtUtil;

    @PostMapping("/signup")
    public UserResponse registerUser(@Valid @RequestBody RegisterRequest request) {

        var user = userService.registerUser(
                request.getFullName(),
                request.getEmail(),
                request.getPassword(),
                request.getBackground()
        );

        return UserResponse.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .role(user.getRole())
                .background(user.getBackground())
                .build();
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {

        var user = userService.loginUser(
                request.getEmail(),
                request.getPassword()
        );

        String token = jwtUtil.generateToken(user);

        return new AuthResponse(token);
    }

}
