package com.beyondlimits.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "beyond_life_progress")
public class BeyondLifeProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false, unique = true)
    private Long userId;

    @Column(name = "supermarket_done")
    private boolean supermarketDone;

    @Column(name = "road_done")
    private boolean roadDone;

    @Column(name = "bus_done")
    private boolean busDone;

    @Column(name = "bank_done")
    private boolean bankDone;

    @Column(name = "healthcare_done")
    private boolean healthcareDone;

    @Column(name = "reward_claimed")
    private boolean rewardClaimed;

    @Column(name = "visited_zones", columnDefinition = "TEXT")
    private String visitedZones = "plaza";

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    public BeyondLifeProgress() {}

    public BeyondLifeProgress(Long userId) {
        this.userId = userId;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public boolean isSupermarketDone() { return supermarketDone; }
    public void setSupermarketDone(boolean supermarketDone) { this.supermarketDone = supermarketDone; }

    public boolean isRoadDone() { return roadDone; }
    public void setRoadDone(boolean roadDone) { this.roadDone = roadDone; }

    public boolean isBusDone() { return busDone; }
    public void setBusDone(boolean busDone) { this.busDone = busDone; }

    public boolean isBankDone() { return bankDone; }
    public void setBankDone(boolean bankDone) { this.bankDone = bankDone; }

    public boolean isHealthcareDone() { return healthcareDone; }
    public void setHealthcareDone(boolean healthcareDone) { this.healthcareDone = healthcareDone; }

    public boolean isRewardClaimed() { return rewardClaimed; }
    public void setRewardClaimed(boolean rewardClaimed) { this.rewardClaimed = rewardClaimed; }

    public String getVisitedZones() { return visitedZones; }
    public void setVisitedZones(String visitedZones) { this.visitedZones = visitedZones; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
