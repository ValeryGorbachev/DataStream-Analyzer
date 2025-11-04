package com.lab.datastreamanalyzer.dto;

import java.time.LocalDateTime;

public class AnalysisResponse {
    
    private Long id;
    private String fileName;
    private Long fileSize;
    private LocalDateTime analysisTime;
    private Long recordCount;
    private Double minValue;
    private Double maxValue;
    private Double averageValue;
    private Double standardDeviation;
    private Long skippedRecords;
    private Long uniqueValues;
    private String tempFilePath;
    private Long durationMillis;
    
    public AnalysisResponse() {}
    
    public AnalysisResponse(Long id, String fileName, Long fileSize, LocalDateTime analysisTime,
                           Long recordCount, Double minValue, Double maxValue,
                           Double averageValue, Double standardDeviation,
                           Long skippedRecords, Long uniqueValues, String tempFilePath,
                           Long durationMillis) {
        this.id = id;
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
        this.durationMillis = durationMillis;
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
