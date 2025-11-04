package com.lab.datastreamanalyzer.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "ANALYSIS_RESULTS")
public class AnalysisResult {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String fileName;
    
    @Column(nullable = false)
    private Long fileSize;
    
    @Column(nullable = false)
    private LocalDateTime analysisTime;
    
    @Column(nullable = false)
    private Long recordCount;
    
    @Column(nullable = false)
    private Double minValue;
    
    @Column(nullable = false)
    private Double maxValue;
    
    @Column(nullable = false)
    private Double averageValue;
    
    @Column(nullable = false)
    private Double standardDeviation;
    
    @Column(nullable = false)
    private Long skippedRecords;
    
    @Column(nullable = false)
    private Long uniqueValues;
    
    @Column
    private String tempFilePath;
    
    @Column(nullable = false)
    private Long durationMillis = 0L;

    public AnalysisResult() {}
    
    public AnalysisResult(String fileName, Long fileSize, LocalDateTime analysisTime,
                         Long recordCount, Double minValue, Double maxValue,
                         Double averageValue, Double standardDeviation,
                         Long skippedRecords, Long uniqueValues, String tempFilePath) {
        this.fileName = fileName;
        this.fileSize = fileSize;
        this.analysisTime = analysisTime;
        this.recordCount = recordCount;
        this.minValue = minValue;
        this.maxValue = maxValue;
        this.averageValue = averageValue;
        this.standardDeviation = standardDeviation;
        this.skippedRecords = skippedRecords;
        this.uniqueValues = uniqueValues;
        this.tempFilePath = tempFilePath;
    }
    
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public String getFileName() {
        return fileName;
    }
    
    public void setFileName(String fileName) {
        this.fileName = fileName;
    }
    
    public Long getFileSize() {
        return fileSize;
    }
    
    public void setFileSize(Long fileSize) {
        this.fileSize = fileSize;
    }
    
    public LocalDateTime getAnalysisTime() {
        return analysisTime;
    }
    
    public void setAnalysisTime(LocalDateTime analysisTime) {
        this.analysisTime = analysisTime;
    }
    
    public Long getRecordCount() {
        return recordCount;
    }
    
    public void setRecordCount(Long recordCount) {
        this.recordCount = recordCount;
    }
    
    public Double getMinValue() {
        return minValue;
    }
    
    public void setMinValue(Double minValue) {
        this.minValue = minValue;
    }
    
    public Double getMaxValue() {
        return maxValue;
    }
    
    public void setMaxValue(Double maxValue) {
        this.maxValue = maxValue;
    }
    
    public Double getAverageValue() {
        return averageValue;
    }
    
    public void setAverageValue(Double averageValue) {
        this.averageValue = averageValue;
    }
    
    public Double getStandardDeviation() {
        return standardDeviation;
    }
    
    public void setStandardDeviation(Double standardDeviation) {
        this.standardDeviation = standardDeviation;
    }
    
    public Long getSkippedRecords() {
        return skippedRecords;
    }
    
    public void setSkippedRecords(Long skippedRecords) {
        this.skippedRecords = skippedRecords;
    }
    
    public Long getUniqueValues() {
        return uniqueValues;
    }
    
    public void setUniqueValues(Long uniqueValues) {
        this.uniqueValues = uniqueValues;
    }
    
    public String getTempFilePath() {
        return tempFilePath;
    }
    
    public void setTempFilePath(String tempFilePath) {
        this.tempFilePath = tempFilePath;
    }

    public Long getDurationMillis() {
        return durationMillis;
    }

    public void setDurationMillis(Long durationMillis) {
        this.durationMillis = durationMillis;
    }
}
