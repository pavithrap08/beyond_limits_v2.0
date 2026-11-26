package com.beyondlimits.dto;

import jakarta.validation.constraints.*;

public class ArtSubmissionRequest {

    @NotBlank(message = "Title is required")
    @Size(min = 3, max = 150, message = "Title must be between 3 and 150 characters")
    private String title;

    @NotBlank(message = "Description is required")
    @Size(min = 10, max = 2000, message = "Description must be between 10 and 2000 characters")
    private String description;

    @NotBlank(message = "Category is required")
    private String category; // DRAWINGS_PAINTINGS, POTTERY_CLAY, CANDLES, CRAFTS_DECORATIVE, JEWELLERY, OTHER

    @NotBlank(message = "Product image is required")
    private String imageUrls;

    private String materialsUsed;

    private String dimensions;

    @NotNull(message = "Suggested price is required")
    @DecimalMin(value = "1.0", message = "Suggested price must be at least ₹1")
    @DecimalMax(value = "5000.0", message = "Maximum allowed suggested price is ₹5,000")
    private Double suggestedPrice;

    public ArtSubmissionRequest() {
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
}
