package com.beyondlimits.repository;

import com.beyondlimits.model.GovtScheme;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface GovtSchemeRepository extends JpaRepository<GovtScheme, String> {
    List<GovtScheme> findAllByOrderByCreatedAtDesc();
}
