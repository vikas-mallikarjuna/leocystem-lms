package com.leocystem.controller;

import com.leocystem.service.NotesService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;

@RestController
@RequestMapping("/api/notes")
@RequiredArgsConstructor
public class NotesController {

    private final NotesService notesService;

    @GetMapping("/generate")
    public ResponseEntity<String> generateNotes(
            @RequestParam String topic,
            Authentication authentication
    ) {
        String notes = notesService.generate(topic);
        return ResponseEntity.ok(notes);
    }

    @GetMapping(value = "/generate/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public Flux<String> generateNotesStream(
            @RequestParam String topic,
            Authentication authentication
    ) {
        return notesService.streamNotes(topic);
    }
}
