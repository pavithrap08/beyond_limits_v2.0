package com.beyondlimits.service;

import com.beyondlimits.model.BeyondLifeProgress;
import com.beyondlimits.model.LessonProgress;
import com.beyondlimits.model.QuizAttempt;
import com.beyondlimits.model.User;
import com.beyondlimits.repository.BeyondLifeProgressRepository;
import com.beyondlimits.repository.LessonProgressRepository;
import com.beyondlimits.repository.QuizAttemptRepository;
import com.beyondlimits.repository.UserRepository;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ProgressReportEmailServiceTest {

    @Test
    void buildsReportAndReturnsPreviewWhenSmtpNotConfigured() {
        UserRepository userRepo = mock(UserRepository.class);
        LessonProgressRepository lessonRepo = mock(LessonProgressRepository.class);
        QuizAttemptRepository quizRepo = mock(QuizAttemptRepository.class);
        BeyondLifeProgressRepository blRepo = mock(BeyondLifeProgressRepository.class);

        User student = new User("alex.rivera@example.com", "hashed", "Alex Rivera", "Alex", "student");
        student.setId(1L);
        student.setTotalPoints(420);
        student.setStreakDays(7);
        student.setInstitution("Delhi Inclusive School");

        LessonProgress lp = new LessonProgress(1L, "math-1");
        lp.setCompleted(true);

        QuizAttempt qa = new QuizAttempt();
        qa.setScore(90);

        BeyondLifeProgress bl = new BeyondLifeProgress(1L);
        bl.setSupermarketDone(true);
        bl.setRoadDone(true);

        when(userRepo.findById(1L)).thenReturn(Optional.of(student));
        when(lessonRepo.findByUserId(1L)).thenReturn(List.of(lp));
        when(quizRepo.findByUserId(1L)).thenReturn(List.of(qa));
        when(blRepo.findByUserId(1L)).thenReturn(Optional.of(bl));

        ProgressReportEmailService service = new ProgressReportEmailService(userRepo, lessonRepo, quizRepo, blRepo);
        Map<String, Object> result = service.sendStudentProgressReport(1L, "parent@example.com", "Keep shining <Alex>!");

        assertEquals("parent@example.com", result.get("recipient"));
        assertTrue(String.valueOf(result.get("subject")).contains("Alex Rivera"));
        String html = String.valueOf(result.get("htmlPreview"));
        assertTrue(html.contains("420 XP"));
        assertTrue(html.contains("Supermarket Budgeting &amp; Change Math"));
        assertTrue(html.contains("Pedestrian Road Crossing &amp; Safety"));
        assertTrue(html.contains("Keep shining &lt;Alex&gt;!"), "HTML note must be escaped");
    }
}
