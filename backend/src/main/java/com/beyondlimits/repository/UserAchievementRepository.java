package com.beyondlimits.repository;

import com.beyondlimits.model.UserAchievement;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface UserAchievementRepository extends JpaRepository<UserAchievement, Long> {
    List<UserAchievement> findByUserId(Long userId);
    Optional<UserAchievement> findByUserIdAndAchievementId(Long userId, String achievementId);
    boolean existsByUserIdAndAchievementId(Long userId, String achievementId);
}
