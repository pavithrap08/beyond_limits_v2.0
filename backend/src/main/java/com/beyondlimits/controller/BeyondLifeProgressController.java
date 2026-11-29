package com.beyondlimits.controller;

import com.beyondlimits.model.BeyondLifeProgress;
import com.beyondlimits.repository.BeyondLifeProgressRepository;
import com.beyondlimits.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/beyond-life/progress")
public class BeyondLifeProgressController {

    private final BeyondLifeProgressRepository progressRepository;
    private final AuthService authService;

    public BeyondLifeProgressController(BeyondLifeProgressRepository progressRepository, AuthService authService) {
        this.progressRepository = progressRepository;
        this.authService = authService;
    }

    private Long resolveUserId(HttpServletRequest request, String headerUserId) {
        Object attr = request.getAttribute("authUserId");
        if (attr instanceof Long uid) return uid;
        if (headerUserId != null && !headerUserId.isBlank()) {
            try {
                return Long.parseLong(headerUserId.trim());
            } catch (NumberFormatException ignored) {}
        }
        return authService.getDefaultUser().getId();
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getProgress(
            HttpServletRequest request,
            @RequestHeader(value = "X-User-Id", required = false) String headerUserId) {
        Long userId = resolveUserId(request, headerUserId);
        BeyondLifeProgress progress = progressRepository.findByUserId(userId)
                .orElseGet(() -> progressRepository.save(new BeyondLifeProgress(userId)));
        return ResponseEntity.ok(toDto(progress));
    }

    @PutMapping
    public ResponseEntity<Map<String, Object>> saveProgress(
            HttpServletRequest request,
            @RequestHeader(value = "X-User-Id", required = false) String headerUserId,
            @RequestBody Map<String, Object> body) {
        Long userId = resolveUserId(request, headerUserId);
        BeyondLifeProgress progress = progressRepository.findByUserId(userId)
                .orElseGet(() -> new BeyondLifeProgress(userId));

        if (Boolean.TRUE.equals(body.get("supermarketDone"))) progress.setSupermarketDone(true);
        if (Boolean.TRUE.equals(body.get("roadDone"))) progress.setRoadDone(true);
        if (Boolean.TRUE.equals(body.get("busDone"))) progress.setBusDone(true);
        if (Boolean.TRUE.equals(body.get("bankDone"))) progress.setBankDone(true);
        if (Boolean.TRUE.equals(body.get("healthcareDone"))) progress.setHealthcareDone(true);
        if (Boolean.TRUE.equals(body.get("rewardClaimed"))) progress.setRewardClaimed(true);

        Object zonesObj = body.get("visitedZones");
        if (zonesObj instanceof List<?> zoneList) {
            Set<String> merged = new LinkedHashSet<>();
            if (progress.getVisitedZones() != null && !progress.getVisitedZones().isBlank()) {
                merged.addAll(Arrays.asList(progress.getVisitedZones().split(",")));
            }
            for (Object z : zoneList) {
                if (z != null && !String.valueOf(z).isBlank()) {
                    merged.add(String.valueOf(z).trim());
                }
            }
            progress.setVisitedZones(String.join(",", merged));
        }

        progress.setUpdatedAt(LocalDateTime.now());
        progress = progressRepository.save(progress);
        return ResponseEntity.ok(toDto(progress));
    }

    private Map<String, Object> toDto(BeyondLifeProgress p) {
        List<String> zones = new ArrayList<>();
        if (p.getVisitedZones() != null && !p.getVisitedZones().isBlank()) {
            for (String z : p.getVisitedZones().split(",")) {
                if (!z.isBlank()) zones.add(z.trim());
            }
        }
        if (zones.isEmpty()) zones.add("plaza");

        Map<String, Object> dto = new LinkedHashMap<>();
        dto.put("userId", p.getUserId());
        dto.put("supermarketDone", p.isSupermarketDone());
        dto.put("roadDone", p.isRoadDone());
        dto.put("busDone", p.isBusDone());
        dto.put("bankDone", p.isBankDone());
        dto.put("healthcareDone", p.isHealthcareDone());
        dto.put("rewardClaimed", p.isRewardClaimed());
        dto.put("visitedZones", zones);
        return dto;
    }
}
