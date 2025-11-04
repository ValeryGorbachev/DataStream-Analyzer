package com.lab.datastreamanalyzer.service;

import com.lab.datastreamanalyzer.dto.ProgressMessage;
import com.lab.datastreamanalyzer.entity.AnalysisResult;
import com.lab.datastreamanalyzer.exeption.CancellationRequestedException;
import com.lab.datastreamanalyzer.repository.AnalysisResultRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicLong;

@Service
public class CsvAnalysisService {


    private final AnalysisResultRepository repository;

    private final SimpMessagingTemplate messagingTemplate;

    public CsvAnalysisService(AnalysisResultRepository repository, SimpMessagingTemplate messagingTemplate) {
        this.repository = repository;
        this.messagingTemplate = messagingTemplate;
    }

    private final Map<String, AtomicBoolean> cancellationFlags = new HashMap<>();

    public AnalysisResult analyzeCsvFile(MultipartFile file, String sessionId) throws IOException {
        String fileName = file.getOriginalFilename();
        long fileSize = file.getSize();
        LocalDateTime analysisTime = LocalDateTime.now();

        Path tempFile = createTempFile(file);

        cancellationFlags.put(sessionId, new AtomicBoolean(false));

        long startedAt = System.nanoTime();
        try {
            sendProgress(sessionId, "Начинаем анализ файла...", 0, "STARTED");

            CsvStatistics stats;
            try {
                stats = processCsvStream(tempFile, sessionId, fileSize);
            } catch (CancellationRequestedException cre) {
                sendProgress(sessionId, "Анализ отменен", 100, "CANCELLED");
                return null;
            }

            if (cancellationFlags.get(sessionId).get()) {
                sendProgress(sessionId, "Анализ отменен", 0, "CANCELLED");
                return null;
            }

            sendProgress(sessionId, "Сохранение результатов...", 100, "SAVING");

            AnalysisResult result = new AnalysisResult(
                    fileName, fileSize, analysisTime,
                    stats.getRecordCount(), stats.getMinValue(), stats.getMaxValue(),
                    stats.getAverageValue(), stats.getStandardDeviation(),
                    stats.getSkippedRecords(), stats.getUniqueValues(),
                    tempFile.toString()
            );

            result = repository.save(result);
            long finishedAt = System.nanoTime();
            long durationMs = (finishedAt - startedAt) / 1_000_000L;
            result.setDurationMillis(durationMs);
            result = repository.save(result);

            limitAnalysisResults();

            sendProgress(sessionId, "Анализ завершен", 100, "COMPLETED");

            return result;

        } finally {
            cancellationFlags.remove(sessionId);
        }
    }

    private CsvStatistics processCsvStream(Path filePath, String sessionId, long fileSize) throws IOException {
        AtomicLong processedBytes = new AtomicLong(0);
        AtomicLong recordCount = new AtomicLong(0);
        AtomicLong skippedRecords = new AtomicLong(0);

        List<Double> values = new ArrayList<>();
        Set<Double> uniqueValues = new HashSet<>();

        try (BufferedReader reader = Files.newBufferedReader(filePath)) {
            String line;
            boolean isFirstLine = true;

            while ((line = reader.readLine()) != null) {
                AtomicBoolean flag = cancellationFlags.get(sessionId);
                if (flag != null && flag.get()) {
                    throw new CancellationRequestedException();
                }

                processedBytes.addAndGet(line.getBytes().length);

                if (isFirstLine) {
                    isFirstLine = false;
                    continue;
                }

                try {
                    String[] parts = line.split(",");
                    if (parts.length >= 2) {
                        String timestamp = parts[0].trim();
                        String valueStr = parts[1].trim();

                        if (timestamp.contains("T") && !valueStr.isEmpty()) {
                            double value = Double.parseDouble(valueStr);
                            values.add(value);
                            uniqueValues.add(value);
                            recordCount.incrementAndGet();
                        } else {
                            skippedRecords.incrementAndGet();
                        }
                    } else {
                        skippedRecords.incrementAndGet();
                    }
                } catch (NumberFormatException e) {
                    skippedRecords.incrementAndGet();
                }
                if (recordCount.get() % 1000 == 0) {
                    int progress = (int) ((processedBytes.get() * 100) / fileSize);
                    sendProgress(sessionId,
                            String.format("Обработано записей: %d", recordCount.get()),
                            progress, "PROCESSING");
                }
            }
        }

        return calculateStatistics(values, uniqueValues, recordCount.get(), skippedRecords.get());
    }

    private CsvStatistics calculateStatistics(List<Double> values, Set<Double> uniqueValues,
                                              long recordCount, long skippedRecords) {
        if (values.isEmpty()) {
            return new CsvStatistics(0, 0.0, 0.0, 0.0, 0.0, skippedRecords, 0);
        }

        double minValue = values.stream().mapToDouble(Double::doubleValue).min().orElse(0.0);
        double maxValue = values.stream().mapToDouble(Double::doubleValue).max().orElse(0.0);
        double averageValue = values.stream().mapToDouble(Double::doubleValue).average().orElse(0.0);

        double variance = values.stream()
                .mapToDouble(value -> Math.pow(value - averageValue, 2))
                .average()
                .orElse(0.0);
        double standardDeviation = Math.sqrt(variance);

        return new CsvStatistics(recordCount, minValue, maxValue, averageValue,
                standardDeviation, skippedRecords, uniqueValues.size());
    }

    private Path createTempFile(MultipartFile file) throws IOException {
        Path tempDir = Paths.get("./temp");
        if (!Files.exists(tempDir)) {
            Files.createDirectories(tempDir);
        }

        String fileName = "temp_" + System.currentTimeMillis() + "_" + file.getOriginalFilename();
        Path tempFile = tempDir.resolve(fileName);

        try (InputStream inputStream = file.getInputStream();
             OutputStream outputStream = Files.newOutputStream(tempFile)) {
            inputStream.transferTo(outputStream);
        }

        return tempFile;
    }

    private void limitAnalysisResults() {
        List<AnalysisResult> allResults = repository.findAll();
        if (allResults.size() > 10) {
            allResults.sort((a, b) -> b.getAnalysisTime().compareTo(a.getAnalysisTime()));
            List<AnalysisResult> toDelete = allResults.subList(10, allResults.size());
            repository.deleteAll(toDelete);
        }
    }

    private void sendProgress(String sessionId, String message, int progress, String status) {
        ProgressMessage progressMsg = new ProgressMessage(message, progress, status);
        messagingTemplate.convertAndSend("/topic/progress/" + sessionId, progressMsg);
    }

    public void cancelAnalysis(String sessionId) {
        AtomicBoolean flag = cancellationFlags.get(sessionId);
        if (flag != null) {
            flag.set(true);
        }
    }


    public Optional<AnalysisResult> getAnalysisById(Long id) {
        return repository.findById(id);
    }

    public Page<AnalysisResult> findAll(Pageable pageable) {
        return repository.findAllByOrderByAnalysisTimeDesc(pageable);
    }

    public Page<AnalysisResult> findByFileName(String fileName, Pageable pageable) {
        return repository.findAllByFileNameContainingIgnoreCase(fileName, pageable);
    }

    public void deleteAnalysis(Long id) {
        Optional<AnalysisResult> result = repository.findById(id);
        if (result.isPresent()) {
            String tempFilePath = result.get().getTempFilePath();
            if (tempFilePath != null) {
                try {
                    Files.deleteIfExists(Paths.get(tempFilePath));
                } catch (IOException e) {
                    System.err.println("Ошибка при удалении временного файла: " + e.getMessage());
                }
            }
            repository.deleteById(id);
        }
    }

    private static class CsvStatistics {
        private final long recordCount;
        private final double minValue;
        private final double maxValue;
        private final double averageValue;
        private final double standardDeviation;
        private final long skippedRecords;
        private final long uniqueValues;

        public CsvStatistics(long recordCount, double minValue, double maxValue,
                             double averageValue, double standardDeviation,
                             long skippedRecords, long uniqueValues) {
            this.recordCount = recordCount;
            this.minValue = minValue;
            this.maxValue = maxValue;
            this.averageValue = averageValue;
            this.standardDeviation = standardDeviation;
            this.skippedRecords = skippedRecords;
            this.uniqueValues = uniqueValues;
        }

        public long getRecordCount() {
            return recordCount;
        }

        public double getMinValue() {
            return minValue;
        }

        public double getMaxValue() {
            return maxValue;
        }

        public double getAverageValue() {
            return averageValue;
        }

        public double getStandardDeviation() {
            return standardDeviation;
        }

        public long getSkippedRecords() {
            return skippedRecords;
        }

        public long getUniqueValues() {
            return uniqueValues;
        }
    }
}
