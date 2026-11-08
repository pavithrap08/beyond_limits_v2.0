package com.beyondlimits.dto;

public class AuthResponse {
    private String token;
    private UserDto user;
    private SettingsDto settings;

    public AuthResponse() {}

    public AuthResponse(String token, UserDto user, SettingsDto settings) {
        this.token = token;
        this.user = user;
        this.settings = settings;
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public UserDto getUser() { return user; }
    public void setUser(UserDto user) { this.user = user; }

    public SettingsDto getSettings() { return settings; }
    public void setSettings(SettingsDto settings) { this.settings = settings; }
}
