package com.leocystem.service;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Flux;

import java.util.List;
import java.util.Map;

@Service
public class NotesService {

    private static final String API_URL = "http://localhost:11434/api/generate";
    private static final String MODEL = "phi";

    public String generate(String topic) {
        System.out.println("Calling Ollama for topic: " + topic);
        try {
            RestTemplate restTemplate = new RestTemplate();

            String prompt = "Write concise study notes about: " + topic + "\n\n" +
                "STRUCTURE REQUIREMENTS:\n" +
                "- Start each section with ## [Section Heading]\n" +
                "- Use bullet points (-) on separate lines\n" +
                "- Keep each bullet point brief (1-2 sentences max)\n" +
                "- Add blank lines between sections\n" +
                "- DO NOT combine multiple points into one line\n" +
                "- Example format:\n" +
                "## Introduction\n" +
                "- Java is a programming language\n" +
                "- It was created by James Gosling\n\n" +
                "## Key Features\n" +
                "- Object-oriented design\n" +
                "- Platform independent\n\n" +
                "Return ONLY the formatted notes, no additional commentary.";

            Map<String, Object> body = Map.of(
                "model", MODEL,
                "prompt", prompt,
                "stream", false,
                "options", Map.of("temperature", 0.3, "num_predict", 800)
            );

            org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
            headers.setContentType(org.springframework.http.MediaType.APPLICATION_JSON);

            org.springframework.http.HttpEntity<Map<String, Object>> entity =
                new org.springframework.http.HttpEntity<>(body, headers);

            var response = restTemplate.postForEntity(API_URL, entity, Map.class);
            System.out.println("Ollama response: " + response.getBody());

            if (response.getBody() != null) {
                Map<?, ?> bodyResp = (Map<?, ?>) response.getBody();
                Object responseText = bodyResp.get("response");
                if (responseText != null) {
                    String raw = responseText.toString();
                    System.out.println("RAW RESPONSE: " + raw);
                    return formatNotes(raw);
                }
            }
        } catch (Exception e) {
            System.err.println("Notes generation error: " + e.getMessage());
            e.printStackTrace();
            return "Notes generation is currently unavailable. Please try again later.";
        }
        return "Could not generate notes for: " + topic;
    }

    private String formatNotes(String raw) {
        if (raw == null || raw.isEmpty()) return raw;

        // Find all headers using pattern ##<text> with optional leading whitespace
        // Match: ## followed by any content (including newlines/camelCase) until next ## or end
        StringBuilder result = new StringBuilder();
        java.util.regex.Pattern headerPattern = java.util.regex.Pattern.compile("##(.*?)(?=##|$)", java.util.regex.Pattern.DOTALL);
        java.util.regex.Matcher matcher = headerPattern.matcher(raw);

        int lastEnd = 0;
        boolean hasHeaders = false;

        while (matcher.find()) {
            hasHeaders = true;
            String headerText = matcher.group(1); // Content after ##
            String matchStart = raw.substring(lastEnd, matcher.start());

            // Add any text between last match and this ## (e.g., newlines)
            if (matchStart.contains("\n")) {
                result.append(matchStart);
            } else if (!matchStart.isEmpty()) {
                result.append(splitCamelCaseAndPunctuation(matchStart.trim()));
            }

            // Format the header
            String formattedHeader = "## " + splitCamelCaseAndPunctuation(headerText.trim());
            result.append(formattedHeader).append("\n\n");

            lastEnd = matcher.end();
        }

        // Handle remaining text after last header
        if (lastEnd < raw.length()) {
            String remaining = raw.substring(lastEnd);
            if (!remaining.isEmpty()) {
                result.append(splitCamelCaseAndPunctuation(remaining.trim()));
            }
        }

        if (!hasHeaders) {
            // No headers found, treat entire text as body
            return splitCamelCaseAndPunctuation(raw);
        }

        return result.toString().trim();
    }

    /**
     * Splits camelCase words and adds punctuation spacing.
     * E.g., "JavaIsProgrammingLanguage" -> "Java Is Programming Language"
     */
    private String splitCamelCaseAndPunctuation(String text) {
        if (text == null || text.isEmpty()) return text;

        // Fix common contractions/stuck words first
        text = text.replaceAll("\\b(itis)\\b", "it is");
        text = text.replaceAll("\\b(suchas)\\b", "such as");
        text = text.replaceAll("\\b(however)\\b", "however");

        // Split on lowercase followed by uppercase (camelCase boundaries)
        // But be careful with short acronyms (2-3 caps) - only split if followed by lowercase
        // Pattern: lowercase letter(s) followed by uppercase, where uppercase is NOT part of 2+ acronym
        text = text.replaceAll("([a-z])([A-Z])", "$1 $2");

        // Split acronyms: "API" in "JavaAPI" should become "API" not "AP I"
        // Only split when we have 2+ uppercase followed by lowercase (end of acronym)
        text = text.replaceAll("([A-Z]{2,})([a-z])", "$1 $2");

        // Add space after periods followed by uppercase (sentence boundaries)
        text = text.replaceAll("\\.([A-Z])", ". $1");

        // Add space after colons followed by uppercase
        text = text.replaceAll(":([A-Z])", ": $1");

        // Handle bullet points: "-Object" -> "- Object"
        text = text.replaceAll("-([A-Za-z])", "- $1");

        // Split sentences that are joined without periods (lowercase followed by uppercase mid-sentence)
        // e.g., "Java is GreatAnd Powerful" -> "Java is Great And Powerful"
        text = text.replaceAll("([a-z])([A-Z][a-z])", "$1 $2");

        // Clean up multiple spaces
        text = text.replaceAll(" +", " ");

        return text;
    }

    // Streaming method using WebClient with Ollama's native /api/generate endpoint
    public Flux<String> streamNotes(String topic) {
        String prompt = "Write concise study notes about: " + topic + "\n\n" +
            "STRUCTURE REQUIREMENTS:\n" +
            "- Start each section with ## [Section Heading]\n" +
            "- Use bullet points (-) on separate lines\n" +
            "- Keep each bullet point brief (1-2 sentences max)\n" +
            "- Add blank lines between sections\n" +
            "- DO NOT combine multiple points into one line\n" +
            "- Example format:\n" +
            "## Introduction\n" +
            "- Java is a programming language\n" +
            "- It was created by James Gosling\n\n" +
            "## Key Features\n" +
            "- Object-oriented design\n" +
            "- Platform independent\n\n" +
            "Return ONLY the formatted notes, no additional commentary.";

        Map<String, Object> requestBody = Map.of(
            "model", MODEL,
            "prompt", prompt,
            "stream", true,
            "options", Map.of("temperature", 0.3, "num_predict", 800)
        );

        return WebClient.create("http://localhost:11434")
            .post()
            .uri("/api/generate")
            .contentType(org.springframework.http.MediaType.APPLICATION_JSON)
            .bodyValue(requestBody)
            .retrieve()
            .bodyToFlux(String.class)
            .filter(line -> !line.trim().isEmpty())
            .map(this::extractText)
            .filter(text -> text != null && !text.isEmpty())
            .map(this::formatNotes)
            .doOnError(e -> System.err.println("Stream error: " + e.getMessage()));
    }

    private String extractText(String chunk) {
        try {
            // Ollama's streaming response is NDJSON with "response" and "done" fields
            // Format: {"model":"llama3.2","response":"text","done":false}
            int responseStart = chunk.indexOf("\"response\":\"");
            if (responseStart == -1) return null;
            responseStart += "\"response\":\"".length();
            int responseEnd = chunk.indexOf("\"", responseStart);
            if (responseEnd == -1) return null;
            String raw = chunk.substring(responseStart, responseEnd);
            // Unescape JSON escape sequences
            return raw
                .replace("\\n", "\n")
                .replace("\\t", "\t")
                .replace("\\\"", "\"")
                .replace("\\\\", "\\");
        } catch (Exception e) {
            return null;
        }
    }
}
