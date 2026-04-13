package com.leocystem.security;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import java.util.List;

@Configuration
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {

        http
            .cors(cors -> {})
            .csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth
                // === Public Endpoints (No Auth Required) ===
                .requestMatchers("/api/auth/**").permitAll()          // Login, Register
                .requestMatchers("/api/courses").permitAll()          // Public course listing
                .requestMatchers("/api/courses/{id}").permitAll()     // Public course details
                .requestMatchers("/api/courses/search").permitAll()  // Public course search
                .requestMatchers("/api/workshops").permitAll()        // Public workshop listing
                .requestMatchers("/api/workshops/{id}").permitAll()   // Public workshop details
                .requestMatchers("/error").permitAll()

                // === Student Endpoints (accessible by both STUDENT and ADMIN) ===
                .requestMatchers("/api/student/**").hasAnyRole("STUDENT", "ADMIN")

                // === Notes Endpoints (authenticated users) ===
                .requestMatchers("/api/notes/**").authenticated()

                // === AI Learning Endpoints (authenticated users) ===
                .requestMatchers("/api/ai/**").authenticated()

                // === Admin Endpoints ===
                .requestMatchers("/api/admin/**").hasRole("ADMIN")

                // === All Other Endpoints (require authentication) ===
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public BCryptPasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOriginPatterns(List.of("http://localhost:*"));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}