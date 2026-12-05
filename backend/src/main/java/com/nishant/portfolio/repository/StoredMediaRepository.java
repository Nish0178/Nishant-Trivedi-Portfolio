package com.nishant.portfolio.repository;

import com.nishant.portfolio.entity.StoredMediaEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface StoredMediaRepository extends JpaRepository<StoredMediaEntity, Long> {
    Optional<StoredMediaEntity> findByMediaKey(String mediaKey);
    void deleteByMediaKey(String mediaKey);
    boolean existsByMediaKey(String mediaKey);
}
