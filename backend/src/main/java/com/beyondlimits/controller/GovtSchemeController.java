package com.beyondlimits.controller;

import com.beyondlimits.model.GovtScheme;
import com.beyondlimits.repository.GovtSchemeRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/schemes")
public class GovtSchemeController {

    private final GovtSchemeRepository govtSchemeRepository;
    private final ObjectMapper objectMapper;

    public GovtSchemeController(GovtSchemeRepository govtSchemeRepository, ObjectMapper objectMapper) {
        this.govtSchemeRepository = govtSchemeRepository;
        this.objectMapper = objectMapper;
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAllSchemes() {
        List<GovtScheme> schemes = govtSchemeRepository.findAllByOrderByCreatedAtDesc();
        List<Map<String, Object>> result = new ArrayList<>();
        for (GovtScheme s : schemes) {
            try {
                Map<String, Object> parsed = objectMapper.readValue(s.getPayloadJson(), new TypeReference<>() {});
                parsed.putIfAbsent("id", s.getId());
                result.add(parsed);
            } catch (Exception ignored) {}
        }
        return ResponseEntity.ok(result);
    }

    @PostMapping
    public ResponseEntity<?> createScheme(@RequestBody Map<String, Object> payload) {
        String id = payload.get("id") != null ? String.valueOf(payload.get("id")) : "custom-scheme-" + System.currentTimeMillis();
        payload.put("id", id);

        GovtScheme scheme = new GovtScheme();
        scheme.setId(id);
        scheme.setTitle(String.valueOf(payload.getOrDefault("title", "Untitled Scheme")));
        scheme.setDepartment(String.valueOf(payload.getOrDefault("department", "DEPwD")));
        scheme.setMinistry(String.valueOf(payload.getOrDefault("ministry", "Government of India")));
        scheme.setCategory(String.valueOf(payload.getOrDefault("category", "scholarships")));
        scheme.setCreatedAt(LocalDateTime.now());
        try {
            scheme.setPayloadJson(objectMapper.writeValueAsString(payload));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid scheme payload"));
        }

        govtSchemeRepository.save(scheme);
        return ResponseEntity.ok(payload);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteScheme(@PathVariable String id) {
        if (govtSchemeRepository.existsById(id)) {
            govtSchemeRepository.deleteById(id);
        }
        return ResponseEntity.ok(Map.of("deleted", true, "id", id));
    }
}
