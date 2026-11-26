package com.beyondlimits.dto;

import com.beyondlimits.model.User;

public class UserDto {
    private Long id;
    private String email;
    private String name;
    private String avatar;
    private String role;
    private String phone;
    private Integer age;
    private String highestEducation;
    private String disabilityCategory;
    private String govtId;
    private String institution;
    private String verificationStatus;
    private int streakDays;
    private int totalPoints;

    public UserDto() {}

    public UserDto(User user) {
        this.id = user.getId();
        this.email = user.getEmail();
        this.name = user.getName();
        this.avatar = user.getAvatar();
        this.role = user.getRole();
        this.phone = user.getPhone();
        this.age = user.getAge();
        this.highestEducation = user.getHighestEducation();
        this.disabilityCategory = user.getDisabilityCategory();
        this.govtId = user.getGovtId();
        this.institution = user.getInstitution();
        this.verificationStatus = user.getVerificationStatus();
        this.streakDays = user.getStreakDays();
        this.totalPoints = user.getTotalPoints();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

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
}
