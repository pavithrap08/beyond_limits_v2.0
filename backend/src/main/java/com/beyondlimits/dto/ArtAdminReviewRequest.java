package com.beyondlimits.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;

public class ArtAdminReviewRequest {

    @NotBlank(message = "Action is required")
    private String action; // UNDER_REVIEW, APPROVE, REJECT, REQUEST_CHANGES, PUBLISH, MARK_SOLD, DELIST

    @DecimalMin(value = "1.0", message = "Approved price must be at least ₹1")
    @DecimalMax(value = "5000.0", message = "Approved price cannot exceed ₹5,000")
    private Double approvedPrice;

    private String adminFeedback;

    public ArtAdminReviewRequest() {
    }

    public String getAction() {
        return action;
    }

    public void setAction(String action) {
        this.action = action;
    }

    public Double getApprovedPrice() {
        return approvedPrice;
    }

    public void setApprovedPrice(Double approvedPrice) {
        this.approvedPrice = approvedPrice;
    }

    public String getAdminFeedback() {
        return adminFeedback;
    }

    public void setAdminFeedback(String adminFeedback) {
        this.adminFeedback = adminFeedback;
    }
}
