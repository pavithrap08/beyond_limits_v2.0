package com.beyondlimits.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;

    @Column(nullable = false)
    private String name;

    private String avatar;

    private String role = "student";

    private String phone;

    private Integer age = 16;

    @Column(name = "highest_education")
    private String highestEducation = "SECONDARY_6_12"; // PRIMARY_1_5, SECONDARY_6_12, UNDERGRADUATE_UG, POSTGRADUATE_PG, LIFELONG_ADULT

    @Column(name = "disability_category")
    private String disabilityCategory = "GENERAL"; // BLIND, LOW_VISION, DEAF_HARD_OF_HEARING, LOCOMOTOR_MOTOR, NEURODIVERGENT, GENERAL

    @Column(name = "govt_id")
    private String govtId; // Optional UDID or Medical Certificate number

    private String institution; // School, College, or Learning Center

    @Column(name = "verification_status")
    private String verificationStatus = "VERIFIED"; // PENDING_VERIFICATION, VERIFIED, REJECTED

    private int streakDays = 1;

    private int totalPoints = 0;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    public User() {}

    public User(String email, String password, String name, String avatar, String role) {
        this.email = email;
        this.password = password;
        this.name = name;
        this.avatar = avatar;
        this.role = role != null ? role : "student";
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getAvatar() { return avatar; }
    public void setAvatar(String avatar) { this.avatar = avatar; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public Integer getAge() { return age; }
    public void setAge(Integer age) { this.age = age; }

    public String getHighestEducation() { return highestEducation; }
    public void setHighestEducation(String highestEducation) { this.highestEducation = highestEducation; }

    public String getDisabilityCategory() { return disabilityCategory; }
    public void setDisabilityCategory(String disabilityCategory) { this.disabilityCategory = disabilityCategory; }

    public String getGovtId() { return govtId; }
    public void setGovtId(String govtId) { this.govtId = govtId; }

    public String getInstitution() { return institution; }
    public void setInstitution(String institution) { this.institution = institution; }

    public String getVerificationStatus() { return verificationStatus; }
    public void setVerificationStatus(String verificationStatus) { this.verificationStatus = verificationStatus; }

    public int getStreakDays() { return streakDays; }
    public void setStreakDays(int streakDays) { this.streakDays = streakDays; }

    public int getTotalPoints() { return totalPoints; }
    public void setTotalPoints(int totalPoints) { this.totalPoints = totalPoints; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
