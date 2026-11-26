package com.beyondlimits.controller;

import com.beyondlimits.dto.ArtAdminReviewRequest;
import com.beyondlimits.dto.ArtSubmissionDto;
import com.beyondlimits.dto.ArtSubmissionRequest;
import com.beyondlimits.model.User;
import com.beyondlimits.repository.ArtSubmissionRepository;
import com.beyondlimits.repository.UserRepository;
import com.beyondlimits.service.ArtSubmissionService;
import com.beyondlimits.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.*;

@RestController
@RequestMapping("/api")
public class ArtSubmissionController {

    private final ArtSubmissionService artSubmissionService;
    private final ArtSubmissionRepository artSubmissionRepository;
    private final UserRepository userRepository;
    private final AuthService authService;

    public ArtSubmissionController(ArtSubmissionService artSubmissionService,
                                   ArtSubmissionRepository artSubmissionRepository,
                                   UserRepository userRepository,
                                   AuthService authService) {
        this.artSubmissionService = artSubmissionService;
        this.artSubmissionRepository = artSubmissionRepository;
        this.userRepository = userRepository;
        this.authService = authService;
    }

    private User resolveCurrentUser(Long userIdHeader) {
        if (userIdHeader != null) {
            Optional<User> userOpt = userRepository.findById(userIdHeader);
            if (userOpt.isPresent()) {
                return userOpt.get();
            }
        }
        return authService.getDefaultUser();
    }

    private User resolveAdminUser(Long userIdHeader) {
        User user = resolveCurrentUser(userIdHeader);
        if (user == null || !"admin".equalsIgnoreCase(user.getRole())) {
            // Check if there is an admin in the database
            Optional<User> adminOpt = userRepository.findAll().stream()
                    .filter(u -> "admin".equalsIgnoreCase(u.getRole()))
                    .findFirst();
            if (userIdHeader != null && (user == null || !"admin".equalsIgnoreCase(user.getRole()))) {
                throw new SecurityException("Access denied: Administrator privileges required");
            }
            return adminOpt.orElse(user);
        }
        return user;
    }

    // =========================================================================
    // CREATOR / STUDENT ENDPOINTS
    // =========================================================================

    @PostMapping("/art/submissions")
    public ResponseEntity<?> submitArtwork(
            @RequestHeader(value = "X-User-Id", required = false) Long userId,
            @Valid @RequestBody ArtSubmissionRequest request) {
        try {
            User creator = resolveCurrentUser(userId);
            ArtSubmissionDto created = artSubmissionService.submitArtwork(creator, request);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (IllegalArgumentException | SecurityException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/art/submissions/my")
    public ResponseEntity<List<ArtSubmissionDto>> getMySubmissions(
            @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        User user = resolveCurrentUser(userId);
        List<ArtSubmissionDto> list = artSubmissionService.getCreatorSubmissions(user.getId());
        return ResponseEntity.ok(list);
    }

    @GetMapping("/art/submissions/{id}")
    public ResponseEntity<?> getSubmissionById(@PathVariable Long id) {
        try {
            ArtSubmissionDto dto = artSubmissionService.getSubmissionById(id);
            return ResponseEntity.ok(dto);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/art/submissions/{id}")
    public ResponseEntity<?> updateSubmission(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Id", required = false) Long userId,
            @Valid @RequestBody ArtSubmissionRequest request) {
        try {
            User creator = resolveCurrentUser(userId);
            ArtSubmissionDto updated = artSubmissionService.updateSubmission(id, creator, request);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException | IllegalStateException | SecurityException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/art/submissions/{id}")
    public ResponseEntity<?> deleteSubmission(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        try {
            User creator = resolveCurrentUser(userId);
            artSubmissionService.deleteSubmission(id, creator);
            return ResponseEntity.ok(Map.of("message", "Submission deleted successfully"));
        } catch (IllegalArgumentException | IllegalStateException | SecurityException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // =========================================================================
    // IMAGE UPLOAD (Photographs of physical crafts or digital artwork)
    // =========================================================================

    @PostMapping("/art/upload-image")
    public ResponseEntity<?> uploadImage(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Uploaded file is empty"));
        }

        // Validate file size (max 5 MB)
        if (file.getSize() > 5 * 1024 * 1024) {
            return ResponseEntity.badRequest().body(Map.of("error", "Image file exceeds maximum allowable size of 5MB"));
        }

        // Validate content type
        String contentType = file.getContentType();
        if (contentType == null || (!contentType.equals("image/jpeg") &&
                !contentType.equals("image/png") &&
                !contentType.equals("image/webp") &&
                !contentType.equals("image/jpg"))) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid file format. Please upload JPG, PNG, or WEBP images"));
        }

        try {
            String uploadDirStr = "./uploads/art";
            Path uploadPath = Paths.get(uploadDirStr);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            String originalFilename = file.getOriginalFilename();
            String extension = ".jpg";
            if (originalFilename != null && originalFilename.lastIndexOf('.') > 0) {
                extension = originalFilename.substring(originalFilename.lastIndexOf('.')).toLowerCase();
            }

            String filename = "art_" + System.currentTimeMillis() + "_" + UUID.randomUUID().toString().substring(0, 8) + extension;
            Path filePath = uploadPath.resolve(filename);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            String fileUrl = "http://localhost:8080/uploads/art/" + filename;
            return ResponseEntity.ok(Map.of(
                    "url", fileUrl,
                    "filename", filename,
                    "size", file.getSize()
            ));
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to save uploaded image: " + e.getMessage()));
        }
    }

    // =========================================================================
    // PUBLIC MARKETPLACE (Only Listed for Sale & Sold)
    // =========================================================================

    @GetMapping("/art/marketplace")
    public ResponseEntity<List<ArtSubmissionDto>> getMarketplaceListings(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search,
            @RequestParam(required = false, defaultValue = "false") boolean includeSold) {
        List<ArtSubmissionDto> listings = artSubmissionService.getMarketplaceListings(category, search, includeSold);
        return ResponseEntity.ok(listings);
    }

    // =========================================================================
    // ADMIN ENDPOINTS
    // =========================================================================

    @GetMapping("/admin/art-submissions")
    public ResponseEntity<?> getAllSubmissionsForAdmin(
            @RequestHeader(value = "X-User-Id", required = false) Long userId,
            @RequestParam(required = false) String status) {
        try {
            User admin = resolveAdminUser(userId);
            List<ArtSubmissionDto> list = artSubmissionService.getAllSubmissionsForAdmin(status);
            return ResponseEntity.ok(list);
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/admin/art-submissions/stats")
    public ResponseEntity<?> getAdminStats(
            @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        try {
            resolveAdminUser(userId);
            long total = artSubmissionRepository.count();
            long pending = artSubmissionRepository.countByStatus("PENDING_REVIEW");
            long underReview = artSubmissionRepository.countByStatus("UNDER_REVIEW");
            long changesRequested = artSubmissionRepository.countByStatus("CHANGES_REQUESTED");
            long approved = artSubmissionRepository.countByStatus("APPROVED");
            long rejected = artSubmissionRepository.countByStatus("REJECTED");
            long listed = artSubmissionRepository.countByStatus("LISTED_FOR_SALE");
            long sold = artSubmissionRepository.countByStatus("SOLD");

            Map<String, Object> stats = new HashMap<>();
            stats.put("total", total);
            stats.put("pendingReview", pending);
            stats.put("underReview", underReview);
            stats.put("changesRequested", changesRequested);
            stats.put("approved", approved);
            stats.put("rejected", rejected);
            stats.put("listedForSale", listed);
            stats.put("sold", sold);

            return ResponseEntity.ok(stats);
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/admin/art-submissions/{id}/review")
    public ResponseEntity<?> reviewSubmission(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Id", required = false) Long userId,
            @Valid @RequestBody ArtAdminReviewRequest reviewRequest) {
        try {
            User admin = resolveAdminUser(userId);
            ArtSubmissionDto updated = artSubmissionService.adminReviewSubmission(id, admin, reviewRequest);
            return ResponseEntity.ok(updated);
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", e.getMessage()));
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
