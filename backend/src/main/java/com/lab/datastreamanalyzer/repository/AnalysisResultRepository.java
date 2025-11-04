package com.lab.datastreamanalyzer.repository;

import com.lab.datastreamanalyzer.entity.AnalysisResult;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AnalysisResultRepository extends JpaRepository<AnalysisResult, Long> {
    Page<AnalysisResult> findAllByOrderByAnalysisTimeDesc(Pageable pageable);
    Page<AnalysisResult> findAllByFileNameContainingIgnoreCase(String fileName, Pageable pageable);
}
