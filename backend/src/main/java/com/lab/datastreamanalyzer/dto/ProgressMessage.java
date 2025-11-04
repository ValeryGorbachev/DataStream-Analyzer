package com.lab.datastreamanalyzer.dto;

public class ProgressMessage {
    
    private String message;
    private int progress;
    private String status;
    
    public ProgressMessage() {}
    
    public ProgressMessage(String message, int progress, String status) {
        this.message = message;
        this.progress = progress;
        this.status = status;
    }
    
    public String getMessage() {
        return message;
    }
    
    public void setMessage(String message) {
        this.message = message;
    }
    
    public int getProgress() {
        return progress;
    }
    
    public void setProgress(int progress) {
        this.progress = progress;
    }
    
    public String getStatus() {
        return status;
    }
    
    public void setStatus(String status) {
        this.status = status;
    }
}
