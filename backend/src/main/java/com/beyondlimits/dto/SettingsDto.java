package com.beyondlimits.dto;

import com.beyondlimits.model.AccessibilitySettings;

public class SettingsDto {
    private String textSize = "default";
    private boolean highContrast = false;
    private boolean dyslexiaFont = false;
    private boolean screenReaderOptimized = false;
    private double audioSpeed = 1.0;
    private boolean autoReadAloud = false;
    private boolean showAchievements = true;

    public SettingsDto() {}

    public SettingsDto(AccessibilitySettings settings) {
        if (settings != null) {
            this.textSize = settings.getTextSize();
            this.highContrast = settings.isHighContrast();
            this.dyslexiaFont = settings.isDyslexiaFont();
            this.screenReaderOptimized = settings.isScreenReaderOptimized();
            this.audioSpeed = settings.getAudioSpeed();
            this.autoReadAloud = settings.isAutoReadAloud();
            this.showAchievements = settings.isShowAchievements();
        }
    }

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
