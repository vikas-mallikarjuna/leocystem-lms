package com.leocystem.controller;

import com.leocystem.service.AiService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiController {

    private final AiService aiService;

    @PostMapping("/generate-notes")
    public ResponseEntity<Map<String, String>> generateNotes(@RequestBody Map<String, String> request) {
        String topic = request.get("topic");
        if (topic == null || topic.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Topic is required"));
        }
        String notes = aiService.generateNotes(topic.trim());
        return ResponseEntity.ok(Map.of("notes", notes));
    }
}