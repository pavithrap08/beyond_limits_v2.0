package com.beyondlimits.repository;

import com.beyondlimits.model.AccessibilitySettings;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface AccessibilitySettingsRepository extends JpaRepository<AccessibilitySettings, Long> {
    Optional<AccessibilitySettings> findByUserId(Long userId);
}
