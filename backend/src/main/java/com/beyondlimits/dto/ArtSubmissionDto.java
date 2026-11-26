package com.beyondlimits.dto;

import com.beyondlimits.model.ArtSubmission;
import java.time.LocalDateTime;

public class ArtSubmissionDto {

    private Long id;
    private Long creatorId;
    private String creatorName;
    private String creatorDisplayName;
    private String title;
    private String description;
    private String category;
    private String imageUrls;
    private String materialsUsed;
    private String dimensions;
    private Double suggestedPrice;
    private Double approvedPrice;
    private String status;
    private String adminFeedback;
    private Long adminId;
    private LocalDateTime submittedAt;
    private LocalDateTime reviewedAt;
    private LocalDateTime listedAt;
    private LocalDateTime soldAt;
    private LocalDateTime updatedAt;

    public ArtSubmissionDto() {
    }

    public ArtSubmissionDto(ArtSubmission entity) {
        this.id = entity.getId();
        this.creatorId = entity.getCreatorId();
        this.creatorName = entity.getCreatorName();
        this.creatorDisplayName = anonymizeCreatorName(entity.getCreatorName());
        this.title = entity.getTitle();
        this.description = entity.getDescription();
        this.category = entity.getCategory();
        this.imageUrls = entity.getImageUrls();
        this.materialsUsed = entity.getMaterialsUsed();
        this.dimensions = entity.getDimensions();
        this.suggestedPrice = entity.getSuggestedPrice();
        this.approvedPrice = entity.getApprovedPrice();
        this.status = entity.getStatus();
        this.adminFeedback = entity.getAdminFeedback();
        this.adminId = entity.getAdminId();
        this.submittedAt = entity.getSubmittedAt();
        this.reviewedAt = entity.getReviewedAt();
        this.listedAt = entity.getListedAt();
        this.soldAt = entity.getSoldAt();
        this.updatedAt = entity.getUpdatedAt();
    }

    private String anonymizeCreatorName(String name) {
        if (name == null || name.isBlank()) return "ArtAbility Creator";
        String[] parts = name.trim().split("\\s+");
        if (parts.length == 1) return parts[0];
        return parts[0] + " " + parts[parts.length - 1].charAt(0) + ".";
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getCreatorId() {
        return creatorId;
    }

    public void setCreatorId(Long creatorId) {
        this.creatorId = creatorId;
    }

    public String getCreatorName() {
        return creatorName;
    }

    public void setCreatorName(String creatorName) {
        this.creatorName = creatorName;
    }

    public String getCreatorDisplayName() {
        return creatorDisplayName;
    }

    public void setCreatorDisplayName(String creatorDisplayName) {
        this.creatorDisplayName = creatorDisplayName;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getImageUrls() {
        return imageUrls;
    }

    public void setImageUrls(String imageUrls) {
        this.imageUrls = imageUrls;
    }

    public String getMaterialsUsed() {
        return materialsUsed;
    }

    public void setMaterialsUsed(String materialsUsed) {
        this.materialsUsed = materialsUsed;
    }

    public String getDimensions() {
        return dimensions;
    }

    public void setDimensions(String dimensions) {
        this.dimensions = dimensions;
    }

    public Double getSuggestedPrice() {
        return suggestedPrice;
    }

    public void setSuggestedPrice(Double suggestedPrice) {
        this.suggestedPrice = suggestedPrice;
    }

    public Double getApprovedPrice() {
        return approvedPrice;
    }

    public void setApprovedPrice(Double approvedPrice) {
        this.approvedPrice = approvedPrice;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getAdminFeedback() {
        return adminFeedback;
    }

    public void setAdminFeedback(String adminFeedback) {
        this.adminFeedback = adminFeedback;
    }

    public Long getAdminId() {
        return adminId;
    }

    public void setAdminId(Long adminId) {
        this.adminId = adminId;
    }

    public LocalDateTime getSubmittedAt() {
        return submittedAt;
    }

    public void setSubmittedAt(LocalDateTime submittedAt) {
        this.submittedAt = submittedAt;
    }

    public LocalDateTime getReviewedAt() {
        return reviewedAt;
    }

    public void setReviewedAt(LocalDateTime reviewedAt) {
        this.reviewedAt = reviewedAt;
    }

    public LocalDateTime getListedAt() {
        return listedAt;
    }

    public void setListedAt(LocalDateTime listedAt) {
        this.listedAt = listedAt;
    }

    public LocalDateTime getSoldAt() {
        return soldAt;
    }

    public void setSoldAt(LocalDateTime soldAt) {
        this.soldAt = soldAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
