package com.beyondlimits.service;

import com.beyondlimits.model.BeyondLifeProgress;
import com.beyondlimits.model.LessonProgress;
import com.beyondlimits.model.QuizAttempt;
import com.beyondlimits.model.User;
import com.beyondlimits.repository.BeyondLifeProgressRepository;
import com.beyondlimits.repository.LessonProgressRepository;
import com.beyondlimits.repository.QuizAttemptRepository;
import com.beyondlimits.repository.UserRepository;
import io.github.cdimascio.dotenv.Dotenv;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class ProgressReportEmailService {

    private static final Logger logger = LoggerFactory.getLogger(ProgressReportEmailService.class);

    private final UserRepository userRepository;
    private final LessonProgressRepository lessonProgressRepository;
    private final QuizAttemptRepository quizAttemptRepository;
    private final BeyondLifeProgressRepository beyondLifeProgressRepository;

    public ProgressReportEmailService(
            UserRepository userRepository,
            LessonProgressRepository lessonProgressRepository,
            QuizAttemptRepository quizAttemptRepository,
            BeyondLifeProgressRepository beyondLifeProgressRepository
    ) {
        this.userRepository = userRepository;
        this.lessonProgressRepository = lessonProgressRepository;
        this.quizAttemptRepository = quizAttemptRepository;
        this.beyondLifeProgressRepository = beyondLifeProgressRepository;
    }

    private String resolveEnv(String key, String fallback) {
        String val = System.getenv(key);
        if (val == null || val.isBlank()) {
            try {
                Dotenv dotenv = Dotenv.configure().ignoreIfMissing().load();
                val = dotenv.get(key);
            } catch (Exception ignored) {}
        }
        return (val != null && !val.isBlank()) ? val.trim() : fallback;
    }

    public boolean isSmtpConfigured() {
        String user = resolveEnv("MAIL_USERNAME", "");
        String pass = resolveEnv("MAIL_PASSWORD", "");
        return !user.isBlank() && !pass.isBlank();
    }

    public Map<String, Object> sendStudentProgressReport(Long userId, String recipientEmail, String customNote) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("Student not found: " + userId));

        String toEmail = (recipientEmail != null && !recipientEmail.isBlank())
                ? recipientEmail.trim()
                : user.getEmail();

        if (toEmail == null || !toEmail.contains("@")) {
            throw new IllegalArgumentException("Please provide a valid recipient email address.");
        }

        List<LessonProgress> lessons = lessonProgressRepository.findByUserId(userId);
        long completedLessons = lessons.stream().filter(LessonProgress::isCompleted).count();

        List<QuizAttempt> attempts = quizAttemptRepository.findByUserId(userId);
        int avgScore = attempts.isEmpty() ? 0 :
                (int) Math.round(attempts.stream().mapToInt(QuizAttempt::getScore).average().orElse(0));

        BeyondLifeProgress bl = beyondLifeProgressRepository.findByUserId(userId).orElse(null);
        List<String> lifeSkillsDone = new ArrayList<>();
        if (bl != null) {
            if (bl.isSupermarketDone()) lifeSkillsDone.add("Supermarket Budgeting & Change Math");
            if (bl.isRoadDone()) lifeSkillsDone.add("Pedestrian Road Crossing & Safety");
            if (bl.isBusDone()) lifeSkillsDone.add("Public Bus Navigation & Fare Calculation");
            if (bl.isBankDone()) lifeSkillsDone.add("Bank & ATM Safe Withdrawal");
            if (bl.isHealthcareDone()) lifeSkillsDone.add("Pharmacy & Healthcare Visit");
        }

        String dateStr = LocalDate.now().format(DateTimeFormatter.ofPattern("MMMM d, yyyy"));
        String subject = String.format("Beyond Limits Progress Report — %s (%s)", user.getName(), dateStr);
        String htmlBody = buildHtmlReport(user, completedLessons, attempts.size(), avgScore, lifeSkillsDone, customNote, dateStr);
        String plainText = buildPlainTextReport(user, completedLessons, attempts.size(), avgScore, lifeSkillsDone, customNote, dateStr);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("recipient", toEmail);
        response.put("subject", subject);
        response.put("studentName", user.getName());
        response.put("plainText", plainText);
        response.put("htmlPreview", htmlBody);
        response.put("smtpConfigured", isSmtpConfigured());

        if (!isSmtpConfigured()) {
            response.put("sent", false);
            response.put("mode", "preview");
            response.put("message", "Email preview ready! To send real emails automatically, add MAIL_USERNAME and MAIL_PASSWORD (Gmail App Password) to backend/.env.");
            return response;
        }

        try {
            JavaMailSenderImpl mailSender = buildMailSender();
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");

            String fromEmail = resolveEnv("MAIL_FROM", resolveEnv("MAIL_USERNAME", "noreply@beyondlimits.edu"));
            helper.setFrom(fromEmail, "Beyond Limits Learning");
            helper.setTo(toEmail);
            helper.setSubject(subject);
            helper.setText(plainText, htmlBody);

            mailSender.send(mimeMessage);
            logger.info("Sent progress report email for student {} to {}", user.getEmail(), toEmail);

            response.put("sent", true);
            response.put("mode", "smtp");
            response.put("message", "Progress report email sent successfully to " + toEmail + "!");
        } catch (Exception e) {
            logger.warn("SMTP email delivery failed for {}: {}", toEmail, e.getMessage());
            response.put("sent", false);
            response.put("mode", "fallback");
            response.put("message", "Could not send via SMTP (" + e.getMessage() + "). You can still send it using the Email App button below.");
        }

        return response;
    }

    private JavaMailSenderImpl buildMailSender() {
        JavaMailSenderImpl sender = new JavaMailSenderImpl();
        sender.setHost(resolveEnv("MAIL_HOST", "smtp.gmail.com"));
        int port = 587;
        try {
            port = Integer.parseInt(resolveEnv("MAIL_PORT", "587"));
        } catch (NumberFormatException ignored) {}
        sender.setPort(port);
        sender.setUsername(resolveEnv("MAIL_USERNAME", ""));
        sender.setPassword(resolveEnv("MAIL_PASSWORD", ""));

        Properties props = sender.getJavaMailProperties();
        props.put("mail.transport.protocol", "smtp");
        props.put("mail.smtp.auth", "true");
        props.put("mail.smtp.starttls.enable", "true");
        props.put("mail.smtp.connectiontimeout", "8000");
        props.put("mail.smtp.timeout", "8000");
        return sender;
    }

    String buildHtmlReport(
            User user,
            long completedLessons,
            int quizCount,
            int avgScore,
            List<String> lifeSkillsDone,
            String customNote,
            String dateStr
    ) {
        String safeName = escapeHtml(user.getName());
        String safeInst = escapeHtml(user.getInstitution() != null ? user.getInstitution() : "Beyond Limits Inclusive Academy");
        String noteHtml = (customNote != null && !customNote.isBlank())
                ? "<div style='margin:20px 0;padding:14px 16px;background:#f5f3ff;border-left:4px solid #7c3aed;border-radius:8px;'>" +
                  "<strong style='color:#4c1d95;'>Personal Note:</strong><p style='margin:6px 0 0;color:#1e293b;'>" + escapeHtml(customNote) + "</p></div>"
                : "";

        StringBuilder skillsHtml = new StringBuilder();
        if (lifeSkillsDone.isEmpty()) {
            skillsHtml.append("<p style='color:#64748b;margin:0;'>Ready to start exploring Beyond Life 3D Real-World Missions!</p>");
        } else {
            skillsHtml.append("<ul style='margin:6px 0 0;padding-left:20px;color:#0f172a;'>");
            for (String skill : lifeSkillsDone) {
                skillsHtml.append("<li style='margin-bottom:4px;'>&#10003; ").append(escapeHtml(skill)).append("</li>");
            }
            skillsHtml.append("</ul>");
        }

        return "<!DOCTYPE html><html><body style='font-family:Segoe UI,Arial,sans-serif;background:#f8fafc;padding:24px;color:#0f172a;'>" +
                "<div style='max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;'>" +
                "<div style='background:linear-gradient(135deg,#4c1d95,#0d9488);padding:24px 28px;color:#ffffff;'>" +
                "<div style='font-size:12px;letter-spacing:1px;text-transform:uppercase;opacity:0.9;'>Beyond Limits &middot; Education for Every Mind</div>" +
                "<h1 style='margin:8px 0 4px;font-size:22px;'>Student Progress Report</h1>" +
                "<div style='font-size:14px;opacity:0.92;'>" + safeName + " &bull; " + dateStr + "</div>" +
                "</div>" +
                "<div style='padding:24px 28px;'>" +
                "<p style='margin-top:0;color:#334155;'>Here is a snapshot of <strong>" + safeName + "</strong>'s recent learning milestones at <strong>" + safeInst + "</strong>.</p>" +
                "<table width='100%' cellpadding='10' cellspacing='0' style='margin:18px 0;border-collapse:separate;border-spacing:8px 0;'>" +
                "<tr>" +
                "<td style='background:#f0fdfa;border:1px solid #99f6e4;border-radius:10px;text-align:center;'>" +
                "<div style='font-size:22px;font-weight:800;color:#0f766e;'>" + user.getTotalPoints() + " XP</div>" +
                "<div style='font-size:12px;color:#475569;'>Total Points</div></td>" +
                "<td style='background:#fff7ed;border:1px solid #fed7aa;border-radius:10px;text-align:center;'>" +
                "<div style='font-size:22px;font-weight:800;color:#c2410c;'>" + user.getStreakDays() + " Days</div>" +
                "<div style='font-size:12px;color:#475569;'>Learning Streak</div></td>" +
                "<td style='background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;text-align:center;'>" +
                "<div style='font-size:22px;font-weight:800;color:#1d4ed8;'>" + completedLessons + "</div>" +
                "<div style='font-size:12px;color:#475569;'>Lessons Done</div></td>" +
                "<td style='background:#faf5ff;border:1px solid #e9d5ff;border-radius:10px;text-align:center;'>" +
                "<div style='font-size:22px;font-weight:800;color:#7e22ce;'>" + avgScore + "%</div>" +
                "<div style='font-size:12px;color:#475569;'>Avg Quiz (" + quizCount + ")</div></td>" +
                "</tr></table>" +
                "<div style='margin:18px 0;padding:16px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;'>" +
                "<strong style='color:#0f172a;'>Beyond Life 3D Real-World Skills (" + lifeSkillsDone.size() + "/5 Completed)</strong>" +
                skillsHtml +
                "</div>" +
                noteHtml +
                "<p style='font-size:13px;color:#64748b;margin-bottom:0;'>Every small step counts! Keep cheering " + safeName + " on.<br/>Warmly,<br/><strong>The Beyond Limits Team</strong></p>" +
                "</div></div></body></html>";
    }

    String buildPlainTextReport(
            User user,
            long completedLessons,
            int quizCount,
            int avgScore,
            List<String> lifeSkillsDone,
            String customNote,
            String dateStr
    ) {
        StringBuilder sb = new StringBuilder();
        sb.append("Beyond Limits — Student Progress Report (").append(dateStr).append(")\n");
        sb.append("====================================================\n");
        sb.append("Student: ").append(user.getName()).append("\n");
        if (user.getInstitution() != null) {
            sb.append("Institution: ").append(user.getInstitution()).append("\n");
        }
        sb.append("Total XP Points: ").append(user.getTotalPoints()).append(" XP\n");
        sb.append("Learning Streak: ").append(user.getStreakDays()).append(" days\n");
        sb.append("Lessons Completed: ").append(completedLessons).append("\n");
        sb.append("Quizzes Attempted: ").append(quizCount).append(" (Average Score: ").append(avgScore).append("%)\n");
        sb.append("Beyond Life 3D Skills Completed: ").append(lifeSkillsDone.size()).append("/5\n");
        for (String skill : lifeSkillsDone) {
            sb.append("  - ").append(skill).append("\n");
        }
        if (customNote != null && !customNote.isBlank()) {
            sb.append("\nNote: ").append(customNote).append("\n");
        }
        sb.append("\nEvery small step counts! — Beyond Limits Team\n");
        return sb.toString();
    }

    private String escapeHtml(String s) {
        if (s == null) return "";
        return s.replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;");
    }
}
