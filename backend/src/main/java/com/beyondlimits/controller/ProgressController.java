package com.beyondlimits.controller;

import com.beyondlimits.dto.ProgressSummaryDto;
import com.beyondlimits.model.LessonProgress;
import com.beyondlimits.model.User;
import com.beyondlimits.service.AuthService;
import com.beyondlimits.service.ProgressService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/progress")
public class ProgressController {

    private final ProgressService progressService;
    private final AuthService authService;

    public ProgressController(ProgressService progressService, AuthService authService) {
        this.progressService = progressService;
        this.authService = authService;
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
}
