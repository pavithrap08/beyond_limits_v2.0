package com.beyondlimits.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class RegisterRequest {

    @NotBlank(message = "Name is required")
    private String name;

    @NotBlank(message = "Email is required")
    @Email(message = "Valid email is required")
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 6, message = "Password must be at least 6 characters")
    private String password;

    private String phone;
    private Integer age;
    private String highestEducation; // PRIMARY_1_5, SECONDARY_6_12, UNDERGRADUATE_UG, POSTGRADUATE_PG, LIFELONG_ADULT
    private String disabilityCategory; // BLIND, LOW_VISION, DEAF_HARD_OF_HEARING, LOCOMOTOR_MOTOR, NEURODIVERGENT, GENERAL
    private String govtId; // Optional UDID or Disability certificate number
    private String institution;
    private String role = "student";
    private String certificateBase64; // Optional base64 image/PDF for Gemini auto-verification
    private String certificateMimeType;

    public RegisterRequest() {}

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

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

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getCertificateBase64() { return certificateBase64; }
    public void setCertificateBase64(String certificateBase64) { this.certificateBase64 = certificateBase64; }

    public String getCertificateMimeType() { return certificateMimeType; }
    public void setCertificateMimeType(String certificateMimeType) { this.certificateMimeType = certificateMimeType; }
}
