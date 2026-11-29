package com.beyondlimits.controller;

import com.beyondlimits.dto.ProgressSummaryDto;
import com.beyondlimits.model.LessonProgress;
import com.beyondlimits.model.User;
import com.beyondlimits.service.AuthService;
import com.beyondlimits.service.ProgressReportEmailService;
import com.beyondlimits.service.ProgressService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/progress")
public class ProgressController {

    private final ProgressService progressService;
    private final AuthService authService;
    private final ProgressReportEmailService progressReportEmailService;

    public ProgressController(ProgressService progressService,
                              AuthService authService,
                              ProgressReportEmailService progressReportEmailService) {
        this.progressService = progressService;
        this.authService = authService;
        this.progressReportEmailService = progressReportEmailService;
    }

    @GetMapping("/summary")
    public ResponseEntity<ProgressSummaryDto> getProgressSummary() {
        User defaultUser = authService.getDefaultUser();
        return ResponseEntity.ok(progressService.getProgressSummary(defaultUser.getId()));
    }

    @PostMapping("/lesson/{lessonId}/complete")
    public ResponseEntity<LessonProgress> markLessonComplete(@PathVariable String lessonId) {
        User defaultUser = authService.getDefaultUser();
        LessonProgress progress = progressService.markLessonComplete(defaultUser.getId(), lessonId);
        return ResponseEntity.ok(progress);
    }

    @PostMapping("/lesson/{lessonId}/section/{sectionIndex}")
    public ResponseEntity<LessonProgress> updateSectionProgress(
            @PathVariable String lessonId,
            @PathVariable int sectionIndex) {
        User defaultUser = authService.getDefaultUser();
        LessonProgress progress = progressService.updateLessonSection(defaultUser.getId(), lessonId, sectionIndex);
        return ResponseEntity.ok(progress);
    }

    @PostMapping("/email-report")
    public ResponseEntity<?> emailMyProgressReport(
            HttpServletRequest request,
            @RequestHeader(value = "X-User-Id", required = false) String headerUserId,
            @RequestBody(required = false) Map<String, String> body) {
        Long userId = null;
        Object attr = request.getAttribute("authUserId");
        if (attr instanceof Long uid) {
            userId = uid;
        } else if (headerUserId != null && !headerUserId.isBlank()) {
            try {
                userId = Long.parseLong(headerUserId.trim());
            } catch (NumberFormatException ignored) {}
        }
        User targetUser = authService.getUserByIdOrDefault(userId);
        try {
            String toEmail = body != null ? body.get("toEmail") : null;
            String note = body != null ? body.get("note") : null;
            return ResponseEntity.ok(progressReportEmailService.sendStudentProgressReport(targetUser.getId(), toEmail, note));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
