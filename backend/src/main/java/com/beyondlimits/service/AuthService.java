package com.beyondlimits.service;

import com.beyondlimits.dto.AuthRequest;
import com.beyondlimits.dto.AuthResponse;
import com.beyondlimits.dto.RegisterRequest;
import com.beyondlimits.dto.SettingsDto;
import com.beyondlimits.dto.UserDto;
import com.beyondlimits.model.AccessibilitySettings;
import com.beyondlimits.model.User;
import com.beyondlimits.model.UserAchievement;
import com.beyondlimits.repository.AccessibilitySettingsRepository;
import com.beyondlimits.repository.UserAchievementRepository;
import com.beyondlimits.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final AccessibilitySettingsRepository settingsRepository;
    private final UserAchievementRepository userAchievementRepository;

    public AuthService(UserRepository userRepository,
                       AccessibilitySettingsRepository settingsRepository,
                       UserAchievementRepository userAchievementRepository) {
        this.userRepository = userRepository;
        this.settingsRepository = settingsRepository;
        this.userAchievementRepository = userAchievementRepository;
    }

    @Transactional
    public AuthResponse login(AuthRequest request) {
        User user = userRepository.findByEmail(request.getEmail().trim().toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password"));

        if (!user.getPassword().equals(request.getPassword())) {
            throw new IllegalArgumentException("Invalid email or password");
        }

        AccessibilitySettings settings = settingsRepository.findByUserId(user.getId())
                .orElseGet(() -> settingsRepository.save(new AccessibilitySettings(user.getId())));

        String token = "bl_" + UUID.randomUUID().toString().replace("-", "");
        return new AuthResponse(token, new UserDto(user), new SettingsDto(settings));
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("An account with this email already exists");
        }

        User user = new User(email, request.getPassword(), request.getName().trim(), "Alex Rivera", request.getRole());
        user.setPhone(request.getPhone());
        user.setAge(request.getAge() != null ? request.getAge() : 16);
        user.setHighestEducation(request.getHighestEducation() != null ? request.getHighestEducation() : "SECONDARY_6_12");
        user.setDisabilityCategory(request.getDisabilityCategory() != null ? request.getDisabilityCategory() : "GENERAL");
        user.setGovtId(request.getGovtId());
        user.setInstitution(request.getInstitution());
        user.setVerificationStatus("PENDING_VERIFICATION"); // New accounts require admin verification
        user.setStreakDays(1);
        user.setTotalPoints(50); // Welcome bonus
        user = userRepository.save(user);

        // Save default accessibility settings calibrated to their registered disability
        AccessibilitySettings settings = new AccessibilitySettings(user.getId());
        String disability = user.getDisabilityCategory();
        if ("BLIND".equalsIgnoreCase(disability) || "LOW_VISION".equalsIgnoreCase(disability)) {
            settings.setHighContrast(true);
            settings.setTextSize("large");
            settings.setScreenReaderOptimized(true);
            settings.setAutoReadAloud(true);
        } else if ("NEURODIVERGENT".equalsIgnoreCase(disability)) {
            settings.setDyslexiaFont(true);
            settings.setTextSize("large");
        } else if ("DEAF_HARD_OF_HEARING".equalsIgnoreCase(disability)) {
            settings.setAutoReadAloud(false);
            settings.setHighContrast(false);
        }
        settings = settingsRepository.save(settings);

        // Grant initial welcome achievement
        userAchievementRepository.save(new UserAchievement(user.getId(), "first-step"));

        String token = "bl_" + UUID.randomUUID().toString().replace("-", "");
        return new AuthResponse(token, new UserDto(user), new SettingsDto(settings));
    }

    public User getDefaultUser() {
        return userRepository.findAll().stream().findFirst().orElseGet(() -> {
            User def = new User("alex.rivera@example.com", "beyondlimit2026", "Alex Rivera", "Alex Rivera", "student");
            def.setStreakDays(5);
            def.setTotalPoints(350);
            return userRepository.save(def);
        });
    }
}
