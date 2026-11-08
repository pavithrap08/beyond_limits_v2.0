package com.beyondlimits.controller;

import com.beyondlimits.dto.SettingsDto;
import com.beyondlimits.model.User;
import com.beyondlimits.service.AuthService;
import com.beyondlimits.service.SettingsService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/settings")
public class SettingsController {

    private final SettingsService settingsService;
    private final AuthService authService;

    public SettingsController(SettingsService settingsService, AuthService authService) {
        this.settingsService = settingsService;
        this.authService = authService;
    }

    @GetMapping
    public ResponseEntity<SettingsDto> getSettings() {
        User defaultUser = authService.getDefaultUser();
        return ResponseEntity.ok(settingsService.getSettings(defaultUser.getId()));
    }

    @PutMapping
    public ResponseEntity<SettingsDto> updateSettings(@RequestBody SettingsDto dto) {
        User defaultUser = authService.getDefaultUser();
        return ResponseEntity.ok(settingsService.updateSettings(defaultUser.getId(), dto));
    }

    @PostMapping("/reset")
    public ResponseEntity<SettingsDto> resetSettings() {
        User defaultUser = authService.getDefaultUser();
        return ResponseEntity.ok(settingsService.resetSettings(defaultUser.getId()));
    }
}
