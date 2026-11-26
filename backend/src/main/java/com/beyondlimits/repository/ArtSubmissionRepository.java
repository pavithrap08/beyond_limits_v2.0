package com.beyondlimits.repository;

import com.beyondlimits.model.ArtSubmission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ArtSubmissionRepository extends JpaRepository<ArtSubmission, Long> {

    List<ArtSubmission> findByCreatorIdOrderBySubmittedAtDesc(Long creatorId);

    List<ArtSubmission> findAllByOrderBySubmittedAtDesc();

    List<ArtSubmission> findByStatusOrderBySubmittedAtDesc(String status);

    List<ArtSubmission> findByStatusOrderByListedAtDesc(String status);

    List<ArtSubmission> findByStatusInOrderByListedAtDesc(List<String> statuses);

    List<ArtSubmission> findByCategoryAndStatusOrderByListedAtDesc(String category, String status);

    long countByStatus(String status);
}
