package com.nishant.portfolio.repository;

import com.nishant.portfolio.entity.CertificateEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CertificateRepository extends JpaRepository<CertificateEntity, Long> {
    List<CertificateEntity> findAllByOrderBySortOrderAsc();
    List<CertificateEntity> findAllByVisibleTrueOrderBySortOrderAsc();
}
