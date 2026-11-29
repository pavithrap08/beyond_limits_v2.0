package com.beyondlimits.repository;

import com.beyondlimits.model.PeerPost;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PeerPostRepository extends JpaRepository<PeerPost, String> {
    List<PeerPost> findAllByOrderByCreatedAtDesc();
}
