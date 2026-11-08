package com.beyondlimits.controller;

import com.beyondlimits.dto.QuizResultDto;
import com.beyondlimits.dto.QuizSubmissionRequest;
import com.beyondlimits.model.Quiz;
import com.beyondlimits.model.User;
import com.beyondlimits.service.AuthService;
import com.beyondlimits.service.QuizService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/quizzes")
public class QuizController {

    private final QuizService quizService;
    private final AuthService authService;

    public QuizController(QuizService quizService, AuthService authService) {
        this.quizService = quizService;
        this.authService = authService;
    }

    @GetMapping("/{id}")
    public ResponseEntity<Quiz> getQuizById(@PathVariable String id) {
        return quizService.getQuizById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/attempt")
    public ResponseEntity<QuizResultDto> submitQuiz(
            @PathVariable String id,
            @RequestBody QuizSubmissionRequest request) {
        User defaultUser = authService.getDefaultUser();
        QuizResultDto result = quizService.submitQuiz(defaultUser.getId(), id, request);
        return ResponseEntity.ok(result);
    }
}
