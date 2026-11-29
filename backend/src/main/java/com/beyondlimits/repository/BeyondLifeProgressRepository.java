package com.beyondlimits.repository;

import com.beyondlimits.model.BeyondLifeProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface BeyondLifeProgressRepository extends JpaRepository<BeyondLifeProgress, Long> {
    Optional<BeyondLifeProgress> findByUserId(Long userId);
}
