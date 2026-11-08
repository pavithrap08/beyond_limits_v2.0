package com.beyondlimits.service;

import com.beyondlimits.dto.SettingsDto;
import com.beyondlimits.model.AccessibilitySettings;
import com.beyondlimits.repository.AccessibilitySettingsRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SettingsService {

    private final AccessibilitySettingsRepository settingsRepository;

    public SettingsService(AccessibilitySettingsRepository settingsRepository) {
        this.settingsRepository = settingsRepository;
    }

    public SettingsDto getSettings(Long userId) {
        AccessibilitySettings settings = settingsRepository.findByUserId(userId)
                .orElseGet(() -> settingsRepository.save(new AccessibilitySettings(userId)));
        return new SettingsDto(settings);
    }

    @Transactional
    public SettingsDto updateSettings(Long userId, SettingsDto dto) {
        AccessibilitySettings settings = settingsRepository.findByUserId(userId)
                .orElseGet(() -> new AccessibilitySettings(userId));

        if (dto.getTextSize() != null) settings.setTextSize(dto.getTextSize());
        settings.setHighContrast(dto.isHighContrast());
        settings.setDyslexiaFont(dto.isDyslexiaFont());
        settings.setScreenReaderOptimized(dto.isScreenReaderOptimized());
        if (dto.getAudioSpeed() > 0) settings.setAudioSpeed(dto.getAudioSpeed());
        settings.setAutoReadAloud(dto.isAutoReadAloud());
        settings.setShowAchievements(dto.isShowAchievements());

        settings = settingsRepository.save(settings);
        return new SettingsDto(settings);
    }

    @Transactional
    public SettingsDto resetSettings(Long userId) {
        AccessibilitySettings settings = settingsRepository.findByUserId(userId)
                .orElseGet(() -> new AccessibilitySettings(userId));

        settings.setTextSize("default");
        settings.setHighContrast(false);
        settings.setDyslexiaFont(false);
        settings.setScreenReaderOptimized(false);
        settings.setAudioSpeed(1.0);
        settings.setAutoReadAloud(false);
        settings.setShowAchievements(true);

        settings = settingsRepository.save(settings);
        return new SettingsDto(settings);
    }
}
