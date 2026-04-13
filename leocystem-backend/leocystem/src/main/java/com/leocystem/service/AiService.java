package com.leocystem.service;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.*;

import java.util.Map;

@Service
public class AiService {

    private static final String OLLAMA_URL = "http://localhost:11434/api/generate";
    private static final String MODEL = "phi";

    private final RestTemplate restTemplate;

    public AiService() {
        this.restTemplate = new RestTemplate();
    }

    public String generateNotes(String topic) {
        String prompt = "Generate structured study notes for the topic: " + topic + "\n\n" +
            "Requirements:\n" +
            "- Use ## for main section headings\n" +
            "- Use bullet points (-) for each point on its own line\n" +
            "- Keep bullet points concise (1-2 sentences)\n" +
            "- Add blank lines between sections\n" +
            "- Format cleanly with proper spacing\n" +
            "- Use markdown formatting\n" +
            "Example:\n" +
            "## Introduction\n" +
            "- Brief intro point\n" +
            "- Another point\n\n" +
            "## Key Concepts\n" +
            "- Concept explanation\n" +
            "- Additional detail\n\n" +
            "Return ONLY the formatted notes.";

        Map<String, Object> body = Map.of(
            "model", MODEL,
            "prompt", prompt,
            "stream", false,
            "options", Map.of("temperature", 0.3, "num_predict", 1024)
        );

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);

        try {
            var response = restTemplate.postForEntity(OLLAMA_URL, entity, Map.class);
            if (response.getBody() != null) {
                Map<?, ?> responseBody = (Map<?, ?>) response.getBody();
                Object notesText = responseBody.get("response");
                if (notesText != null) {
                    return notesText.toString().trim();
                }
            }
        } catch (Exception e) {
            return "Error generating notes: " + e.getMessage();
        }

        return "No notes generated for: " + topic;
    }
}