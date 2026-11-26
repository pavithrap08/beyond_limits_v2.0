package com.beyondlimits.service;

import com.beyondlimits.dto.ArtAdminReviewRequest;
import com.beyondlimits.dto.ArtSubmissionDto;
import com.beyondlimits.dto.ArtSubmissionRequest;
import com.beyondlimits.model.ArtSubmission;
import com.beyondlimits.model.User;
import com.beyondlimits.repository.ArtSubmissionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ArtSubmissionService {

    public static final double MAX_PRICE = 5000.0;
    public static final double MIN_PRICE = 1.0;

    private final ArtSubmissionRepository artSubmissionRepository;

    public ArtSubmissionService(ArtSubmissionRepository artSubmissionRepository) {
        this.artSubmissionRepository = artSubmissionRepository;
    }

    @Transactional
    public ArtSubmissionDto submitArtwork(User creator, ArtSubmissionRequest request) {
        validateSuggestedPrice(request.getSuggestedPrice());

        ArtSubmission submission = new ArtSubmission(
                creator.getId(),
                creator.getName(),
                request.getTitle().trim(),
                request.getDescription().trim(),
                request.getCategory().trim(),
                request.getImageUrls().trim(),
                request.getSuggestedPrice()
        );
        submission.setMaterialsUsed(request.getMaterialsUsed() != null ? request.getMaterialsUsed().trim() : null);
        submission.setDimensions(request.getDimensions() != null ? request.getDimensions().trim() : null);
        submission.setStatus("PENDING_REVIEW");
        submission.setSubmittedAt(LocalDateTime.now());
        submission.setUpdatedAt(LocalDateTime.now());

        ArtSubmission saved = artSubmissionRepository.save(submission);
        return new ArtSubmissionDto(saved);
    }

    @Transactional(readOnly = true)
    public List<ArtSubmissionDto> getCreatorSubmissions(Long creatorId) {
        return artSubmissionRepository.findByCreatorIdOrderBySubmittedAtDesc(creatorId)
                .stream()
                .map(ArtSubmissionDto::new)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ArtSubmissionDto getSubmissionById(Long id) {
        ArtSubmission submission = artSubmissionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Art submission not found with id: " + id));
        return new ArtSubmissionDto(submission);
    }

    @Transactional
    public ArtSubmissionDto updateSubmission(Long id, User creator, ArtSubmissionRequest request) {
        ArtSubmission submission = artSubmissionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Art submission not found with id: " + id));

        // Ensure user is the creator or admin
        boolean isCreator = submission.getCreatorId().equals(creator.getId());
        boolean isAdmin = "admin".equalsIgnoreCase(creator.getRole());
        if (!isCreator && !isAdmin) {
            throw new SecurityException("You do not have permission to modify this submission");
        }

        // Only allowed when PENDING_REVIEW or CHANGES_REQUESTED
        if (!"PENDING_REVIEW".equals(submission.getStatus()) && !"CHANGES_REQUESTED".equals(submission.getStatus())) {
            throw new IllegalStateException("Only submissions in 'Pending Review' or 'Changes Requested' state can be updated");
        }

        validateSuggestedPrice(request.getSuggestedPrice());

        submission.setTitle(request.getTitle().trim());
        submission.setDescription(request.getDescription().trim());
        submission.setCategory(request.getCategory().trim());
        submission.setImageUrls(request.getImageUrls().trim());
        submission.setMaterialsUsed(request.getMaterialsUsed() != null ? request.getMaterialsUsed().trim() : null);
        submission.setDimensions(request.getDimensions() != null ? request.getDimensions().trim() : null);
        submission.setSuggestedPrice(request.getSuggestedPrice());
        // Reset status back to PENDING_REVIEW after creator updates
        submission.setStatus("PENDING_REVIEW");
        submission.setUpdatedAt(LocalDateTime.now());

        ArtSubmission saved = artSubmissionRepository.save(submission);
        return new ArtSubmissionDto(saved);
    }

    @Transactional
    public void deleteSubmission(Long id, User creator) {
        ArtSubmission submission = artSubmissionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Art submission not found with id: " + id));

        boolean isCreator = submission.getCreatorId().equals(creator.getId());
        boolean isAdmin = "admin".equalsIgnoreCase(creator.getRole());
        if (!isCreator && !isAdmin) {
            throw new SecurityException("You do not have permission to delete this submission");
        }

        if (!"PENDING_REVIEW".equals(submission.getStatus()) && !"CHANGES_REQUESTED".equals(submission.getStatus())) {
            throw new IllegalStateException("Cannot delete an artwork that has already been approved, listed, or sold");
        }

        artSubmissionRepository.delete(submission);
    }

    @Transactional(readOnly = true)
    public List<ArtSubmissionDto> getAllSubmissionsForAdmin(String status) {
        List<ArtSubmission> submissions;
        if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
            submissions = artSubmissionRepository.findByStatusOrderBySubmittedAtDesc(status.toUpperCase().trim());
        } else {
            submissions = artSubmissionRepository.findAllByOrderBySubmittedAtDesc();
        }
        return submissions.stream().map(ArtSubmissionDto::new).collect(Collectors.toList());
    }

    @Transactional
    public ArtSubmissionDto adminReviewSubmission(Long id, User admin, ArtAdminReviewRequest review) {
        if (!"admin".equalsIgnoreCase(admin.getRole())) {
            throw new SecurityException("Only administrators can perform artwork reviews and approval actions");
        }

        ArtSubmission submission = artSubmissionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Art submission not found with id: " + id));

        String action = review.getAction().toUpperCase().trim();
        submission.setAdminId(admin.getId());
        submission.setReviewedAt(LocalDateTime.now());
        submission.setUpdatedAt(LocalDateTime.now());

        switch (action) {
            case "UNDER_REVIEW":
                submission.setStatus("UNDER_REVIEW");
                if (review.getAdminFeedback() != null) {
                    submission.setAdminFeedback(review.getAdminFeedback().trim());
                }
                break;

            case "APPROVE":
                Double finalPrice = review.getApprovedPrice();
                if (finalPrice == null) {
                    finalPrice = submission.getSuggestedPrice();
                }
                validateApprovedPrice(finalPrice);
                submission.setApprovedPrice(finalPrice);
                submission.setStatus("APPROVED");
                if (review.getAdminFeedback() != null && !review.getAdminFeedback().isBlank()) {
                    submission.setAdminFeedback(review.getAdminFeedback().trim());
                }
                break;

            case "REQUEST_CHANGES":
                if (review.getAdminFeedback() == null || review.getAdminFeedback().isBlank()) {
                    throw new IllegalArgumentException("Feedback explaining required changes is required");
                }
                submission.setStatus("CHANGES_REQUESTED");
                submission.setAdminFeedback(review.getAdminFeedback().trim());
                break;

            case "REJECT":
                if (review.getAdminFeedback() == null || review.getAdminFeedback().isBlank()) {
                    throw new IllegalArgumentException("Feedback explaining rejection reason is required");
                }
                submission.setStatus("REJECTED");
                submission.setAdminFeedback(review.getAdminFeedback().trim());
                break;

            case "PUBLISH":
                if (!"APPROVED".equals(submission.getStatus()) && !"LISTED_FOR_SALE".equals(submission.getStatus())) {
                    throw new IllegalStateException("Artwork must be approved by admin before publishing to marketplace");
                }
                if (submission.getApprovedPrice() == null || submission.getApprovedPrice() <= 0) {
                    submission.setApprovedPrice(submission.getSuggestedPrice());
                }
                submission.setStatus("LISTED_FOR_SALE");
                submission.setListedAt(LocalDateTime.now());
                if (review.getAdminFeedback() != null && !review.getAdminFeedback().isBlank()) {
                    submission.setAdminFeedback(review.getAdminFeedback().trim());
                }
                break;

            case "MARK_SOLD":
                if (!"LISTED_FOR_SALE".equals(submission.getStatus())) {
                    throw new IllegalStateException("Item must be listed for sale to be marked as sold");
                }
                submission.setStatus("SOLD");
                submission.setSoldAt(LocalDateTime.now());
                if (review.getAdminFeedback() != null && !review.getAdminFeedback().isBlank()) {
                    submission.setAdminFeedback(review.getAdminFeedback().trim());
                }
                break;

            case "DELIST":
                submission.setStatus("APPROVED");
                if (review.getAdminFeedback() != null && !review.getAdminFeedback().isBlank()) {
                    submission.setAdminFeedback(review.getAdminFeedback().trim());
                }
                break;

            default:
                throw new IllegalArgumentException("Invalid review action: " + action);
        }

        ArtSubmission saved = artSubmissionRepository.save(submission);
        return new ArtSubmissionDto(saved);
    }

    @Transactional(readOnly = true)
    public List<ArtSubmissionDto> getMarketplaceListings(String category, String search, boolean includeSold) {
        List<String> statuses = includeSold ? List.of("LISTED_FOR_SALE", "SOLD") : List.of("LISTED_FOR_SALE");
        List<ArtSubmission> items = artSubmissionRepository.findByStatusInOrderByListedAtDesc(statuses);

        return items.stream()
                .filter(item -> {
                    if (category == null || category.isBlank() || "ALL".equalsIgnoreCase(category)) {
                        return true;
                    }
                    return category.equalsIgnoreCase(item.getCategory());
                })
                .filter(item -> {
                    if (search == null || search.isBlank()) {
                        return true;
                    }
                    String q = search.toLowerCase().trim();
                    return item.getTitle().toLowerCase().contains(q) ||
                            item.getDescription().toLowerCase().contains(q) ||
                            (item.getMaterialsUsed() != null && item.getMaterialsUsed().toLowerCase().contains(q));
                })
                .map(ArtSubmissionDto::new)
                .collect(Collectors.toList());
    }

    private void validateSuggestedPrice(Double price) {
        if (price == null) {
            throw new IllegalArgumentException("Suggested price is required");
        }
        if (price < MIN_PRICE || price > MAX_PRICE) {
            throw new IllegalArgumentException("Suggested price must be between ₹" + (int) MIN_PRICE + " and ₹" + (int) MAX_PRICE);
        }
    }

    private void validateApprovedPrice(Double price) {
        if (price == null) {
            throw new IllegalArgumentException("Approved price is required");
        }
        if (price < MIN_PRICE || price > MAX_PRICE) {
            throw new IllegalArgumentException("Final approved price must be between ₹" + (int) MIN_PRICE + " and ₹" + (int) MAX_PRICE);
        }
    }
}
