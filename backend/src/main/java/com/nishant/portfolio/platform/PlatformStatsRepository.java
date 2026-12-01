package com.nishant.portfolio.platform;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PlatformStatsRepository extends JpaRepository<PlatformStats, Long> {
    Optional<PlatformStats> findByAccount_Platform(PlatformType platform);
    Optional<PlatformStats> findByAccount(PlatformAccount account);
}
