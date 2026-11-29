package com.beyondlimits.controller;

import com.beyondlimits.dto.UserDto;
import com.beyondlimits.model.Course;
import com.beyondlimits.model.LessonProgress;
import com.beyondlimits.model.QuizAttempt;
import com.beyondlimits.model.User;
import com.beyondlimits.repository.CourseRepository;
import com.beyondlimits.repository.LessonProgressRepository;
import com.beyondlimits.repository.QuizAttemptRepository;
import com.beyondlimits.repository.UserRepository;
import com.beyondlimits.service.ProgressReportEmailService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserRepository userRepository;
    private final LessonProgressRepository lessonProgressRepository;
    private final QuizAttemptRepository quizAttemptRepository;
    private final CourseRepository courseRepository;
    private final ProgressReportEmailService progressReportEmailService;

    public AdminController(UserRepository userRepository,
                           LessonProgressRepository lessonProgressRepository,
                           QuizAttemptRepository quizAttemptRepository,
                           CourseRepository courseRepository,
                           ProgressReportEmailService progressReportEmailService) {
        this.userRepository = userRepository;
        this.lessonProgressRepository = lessonProgressRepository;
        this.quizAttemptRepository = quizAttemptRepository;
        this.courseRepository = courseRepository;
        this.progressReportEmailService = progressReportEmailService;
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserDto>> getAllUsers() {
        List<User> users = userRepository.findAll();
        List<UserDto> dtos = users.stream().map(UserDto::new).collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @PostMapping("/users/{userId}/verify")
    public ResponseEntity<UserDto> verifyUser(
            @PathVariable Long userId,
            @RequestBody(required = false) Map<String, String> body) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + userId));
        String status = (body != null && body.containsKey("status")) ? body.get("status") : "VERIFIED";
        user.setVerificationStatus(status);
        user = userRepository.save(user);
        return ResponseEntity.ok(new UserDto(user));
    }

    @GetMapping("/users/{userId}/progress")
    public ResponseEntity<List<LessonProgress>> getStudentProgress(@PathVariable Long userId) {
        List<LessonProgress> progress = lessonProgressRepository.findByUserId(userId);
        return ResponseEntity.ok(progress);
    }

    @GetMapping("/users/{userId}/quiz-attempts")
    public ResponseEntity<List<QuizAttempt>> getStudentQuizAttempts(@PathVariable Long userId) {
        List<QuizAttempt> attempts = quizAttemptRepository.findByUserId(userId);
        return ResponseEntity.ok(attempts);
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        long totalUsers = userRepository.count();
        long totalStudents = userRepository.findAll().stream()
                .filter(u -> "student".equals(u.getRole())).count();
        long totalLessonsCompleted = lessonProgressRepository.findAll().stream()
                .filter(LessonProgress::isCompleted).count();
        List<QuizAttempt> allAttempts = quizAttemptRepository.findAll();
        double avgScore = allAttempts.isEmpty() ? 0 :
                allAttempts.stream().mapToInt(QuizAttempt::getScore).average().orElse(0);

        return ResponseEntity.ok(Map.of(
                "totalUsers", totalUsers,
                "totalStudents", totalStudents,
                "totalLessonsCompleted", totalLessonsCompleted,
                "averageQuizScore", Math.round(avgScore)
        ));
    }

    @PostMapping("/courses")
    public ResponseEntity<Course> createCourse(@RequestBody Map<String, Object> body) {
        String id = body.get("id") != null ? String.valueOf(body.get("id")) : "custom-" + System.currentTimeMillis();
        String title = String.valueOf(body.getOrDefault("title", "Untitled Course")).trim();
        String description = String.valueOf(body.getOrDefault("description", "")).trim();
        String subject = String.valueOf(body.getOrDefault("subject", "General")).trim();
        String level = String.valueOf(body.getOrDefault("level", "Beginner")).trim();
        int minutes = 30;
        Object minObj = body.get("estimatedMinutes") != null ? body.get("estimatedMinutes") : body.get("durationMinutes");
        if (minObj != null) {
            try {
                minutes = Integer.parseInt(String.valueOf(minObj));
            } catch (NumberFormatException ignored) {}
        }
        Course course = new Course(id, title, description, subject, level, minutes, "BookOpen", "custom,admin-published");
        course = courseRepository.save(course);
        return ResponseEntity.ok(course);
    }

    @DeleteMapping("/courses/{courseId}")
    public ResponseEntity<Map<String, Object>> deleteCourse(@PathVariable String courseId) {
        if (courseRepository.existsById(courseId)) {
            courseRepository.deleteById(courseId);
        }
        return ResponseEntity.ok(Map.of("deleted", true, "id", courseId));
    }

    @PostMapping("/users/{userId}/email-report")
    public ResponseEntity<?> emailStudentReport(
            @PathVariable Long userId,
            @RequestBody(required = false) Map<String, String> body) {
        try {
            String toEmail = body != null ? body.get("toEmail") : null;
            String note = body != null ? body.get("note") : null;
            return ResponseEntity.ok(progressReportEmailService.sendStudentProgressReport(userId, toEmail, note));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
