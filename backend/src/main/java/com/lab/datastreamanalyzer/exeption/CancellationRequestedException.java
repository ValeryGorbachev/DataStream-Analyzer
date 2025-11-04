package com.lab.datastreamanalyzer.exeption;


public class CancellationRequestedException extends RuntimeException {
    public CancellationRequestedException() {
        super("Analysis cancelled by user");
    }
}


