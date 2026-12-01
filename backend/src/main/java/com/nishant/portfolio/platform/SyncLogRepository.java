package com.nishant.portfolio.platform;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SyncLogRepository extends JpaRepository<SyncLog, Long> {
    List<SyncLog> findByPlatformOrderByStartedAtDesc(String platform, Pageable pageable);
    List<SyncLog> findTop20ByOrderByStartedAtDesc();
}
