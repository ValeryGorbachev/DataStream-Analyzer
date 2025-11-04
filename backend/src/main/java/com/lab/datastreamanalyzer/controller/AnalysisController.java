package com.lab.datastreamanalyzer.controller;

import com.lab.datastreamanalyzer.dto.AnalysisResponse;
import com.lab.datastreamanalyzer.entity.AnalysisResult;
import com.lab.datastreamanalyzer.mapper.AnalysisResultMapper;
import com.lab.datastreamanalyzer.service.CsvAnalysisService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class AnalysisController {


    private final CsvAnalysisService csvAnalysisService;

    private final AnalysisResultMapper analysisResultMapper;

    public AnalysisController(CsvAnalysisService csvAnalysisService, AnalysisResultMapper analysisResultMapper) {
        this.csvAnalysisService = csvAnalysisService;
        this.analysisResultMapper = analysisResultMapper;
    }

    @PostMapping("/analyze")
    public ResponseEntity<?> analyzeFile(@RequestParam("file") MultipartFile file,
                                         @RequestParam(value = "sessionId", required = false) String sessionId) {
        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body("Файл не может быть пустым");
            }

            if (!file.getContentType().equals("text/csv")) {
                return ResponseEntity.badRequest().body("Поддерживаются только CSV файлы");
            }

            if (file.getSize() > 50 * 1024 * 1024) {
                return ResponseEntity.badRequest().body("Размер файла не должен превышать 50MB");
            }

            if (sessionId == null || sessionId.isEmpty()) {
                sessionId = UUID.randomUUID().toString();
            }

            AnalysisResult result = csvAnalysisService.analyzeCsvFile(file, sessionId);

            if (result == null) {
                return ResponseEntity.status(HttpStatus.REQUEST_TIMEOUT).body("Анализ был отменен");
            }

            AnalysisResponse response = analysisResultMapper.toResponse(result);

            return ResponseEntity.ok(response);

        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Ошибка при обработке файла: " + e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Внутренняя ошибка сервера: " + e.getMessage());
        }
    }

    @GetMapping("/history")
    public ResponseEntity<Page<AnalysisResponse>> getAnalysisHistory(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String fileName) {
        Pageable pageable = PageRequest.of(page, size);
        Page<AnalysisResult> resultPage = (fileName != null && !fileName.isBlank())
                ? csvAnalysisService.findByFileName(fileName, pageable)
                : csvAnalysisService.findAll(pageable);
        Page<AnalysisResponse> mapped = resultPage.map(analysisResultMapper::toResponse);
        return ResponseEntity.ok(mapped);
    }

    @GetMapping("/checkConnection")
    public ResponseEntity<String> checkConnection() {
        return ResponseEntity.ok("OK");
    }

    @GetMapping("/history/{id}")
    public ResponseEntity<?> getAnalysisById(@PathVariable Long id) {
        Optional<AnalysisResult> result = csvAnalysisService.getAnalysisById(id);

        if (result.isPresent()) {
            AnalysisResponse response = analysisResultMapper.toResponse(result.get());
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/history/{id}")
    public ResponseEntity<?> deleteAnalysis(@PathVariable Long id) {
        try {
            csvAnalysisService.deleteAnalysis(id);
            return ResponseEntity.ok().body("Анализ успешно удален");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Ошибка при удалении анализа: " + e.getMessage());
        }
    }

    @PostMapping("/cancel/{sessionId}")
    public ResponseEntity<?> cancelAnalysis(@PathVariable String sessionId) {
        csvAnalysisService.cancelAnalysis(sessionId);
        return ResponseEntity.ok().body("Запрос на отмену отправлен");
    }

    
}
