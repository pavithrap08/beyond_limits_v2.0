package com.beyondlimits.repository;

import com.beyondlimits.model.Achievement;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AchievementRepository extends JpaRepository<Achievement, String> {
    List<Achievement> findByCategory(String category);
}
