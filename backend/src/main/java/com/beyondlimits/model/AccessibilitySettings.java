package com.beyondlimits.model;

import jakarta.persistence.*;

@Entity
@Table(name = "accessibility_settings")
public class AccessibilitySettings {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false, unique = true)
    private Long userId;

    @Column(name = "text_size")
    private String textSize = "default"; // 'default', 'large', 'extra-large'

    @Column(name = "high_contrast")
    private boolean highContrast = false;

    @Column(name = "dyslexia_font")
    private boolean dyslexiaFont = false;

    @Column(name = "screen_reader_optimized")
    private boolean screenReaderOptimized = false;

    @Column(name = "audio_speed")
    private double audioSpeed = 1.0;

    @Column(name = "auto_read_aloud")
    private boolean autoReadAloud = false;

    @Column(name = "show_achievements")
    private boolean showAchievements = true;

    public AccessibilitySettings() {}

    public AccessibilitySettings(Long userId) {
        this.userId = userId;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getTextSize() { return textSize; }
    public void setTextSize(String textSize) { this.textSize = textSize; }

    public boolean isHighContrast() { return highContrast; }
    public void setHighContrast(boolean highContrast) { this.highContrast = highContrast; }

    public boolean isDyslexiaFont() { return dyslexiaFont; }
    public void setDyslexiaFont(boolean dyslexiaFont) { this.dyslexiaFont = dyslexiaFont; }

    public boolean isScreenReaderOptimized() { return screenReaderOptimized; }
    public void setScreenReaderOptimized(boolean screenReaderOptimized) { this.screenReaderOptimized = screenReaderOptimized; }

    public double getAudioSpeed() { return audioSpeed; }
    public void setAudioSpeed(double audioSpeed) { this.audioSpeed = audioSpeed; }

    public boolean isAutoReadAloud() { return autoReadAloud; }
    public void setAutoReadAloud(boolean autoReadAloud) { this.autoReadAloud = autoReadAloud; }

    public boolean isShowAchievements() { return showAchievements; }
    public void setShowAchievements(boolean showAchievements) { this.showAchievements = showAchievements; }
}
