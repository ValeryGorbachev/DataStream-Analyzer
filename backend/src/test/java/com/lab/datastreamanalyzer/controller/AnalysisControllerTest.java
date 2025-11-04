package com.lab.datastreamanalyzer.controller;

import com.lab.datastreamanalyzer.dto.AnalysisResponse;
import com.lab.datastreamanalyzer.entity.AnalysisResult;
import com.lab.datastreamanalyzer.mapper.AnalysisResultMapper;
import com.lab.datastreamanalyzer.service.CsvAnalysisService;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers = AnalysisController.class)
class AnalysisControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private CsvAnalysisService csvAnalysisService;

    @MockBean
    private AnalysisResultMapper mapper;

    private AnalysisResult stubEntity() {
        AnalysisResult r = new AnalysisResult();
        r.setId(1L);
        r.setFileName("test.csv");
        r.setFileSize(10L);
        r.setAnalysisTime(LocalDateTime.now());
        r.setRecordCount(2L);
        r.setMinValue(1.0);
        r.setMaxValue(2.0);
        r.setAverageValue(1.5);
        r.setStandardDeviation(0.5);
        r.setSkippedRecords(0L);
        r.setUniqueValues(2L);
        r.setTempFilePath("/tmp/test.csv");
        r.setDurationMillis(123L);
        return r;
    }

    private AnalysisResponse stubResponse() {
        AnalysisResult r = stubEntity();
        return new AnalysisResponse(
                r.getId(), r.getFileName(), r.getFileSize(), r.getAnalysisTime(),
                r.getRecordCount(), r.getMinValue(), r.getMaxValue(), r.getAverageValue(),
                r.getStandardDeviation(), r.getSkippedRecords(), r.getUniqueValues(),
                r.getTempFilePath(), r.getDurationMillis()
        );
    }

    @Test
    void analyzeFile_empty_returnsBadRequest() throws Exception {
        MockMultipartFile file = new MockMultipartFile("file", "", "text/csv", new byte[]{});
        mockMvc.perform(multipart("/api/analyze").file(file))
                .andExpect(status().isBadRequest());
    }

    @Test
    void analyzeFile_ok_returnsResponse() throws Exception {
        MockMultipartFile file = new MockMultipartFile("file", "test.csv", "text/csv", "timestamp,value\n2025-01-01T00:00:00,1".getBytes());
        AnalysisResult entity = stubEntity();
        Mockito.when(csvAnalysisService.analyzeCsvFile(Mockito.any(), Mockito.any())).thenReturn(entity);
        Mockito.when(mapper.toResponse(Mockito.any())).thenReturn(stubResponse());

        mockMvc.perform(multipart("/api/analyze").file(file)
                        .param("sessionId", "sess-1"))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON));
    }

    @Test
    void getHistory_returnsPage() throws Exception {
        AnalysisResult entity = stubEntity();
        Page<AnalysisResult> page = new PageImpl<>(List.of(entity), PageRequest.of(0, 10), 1);
        Mockito.when(csvAnalysisService.findAll(Mockito.any())).thenReturn(page);
        Mockito.when(mapper.toResponse(Mockito.any())).thenReturn(stubResponse());

        mockMvc.perform(get("/api/history").param("page", "0").param("size", "10"))
                .andExpect(status().isOk());
    }

    @Test
    void getById_found_returnsOk() throws Exception {
        AnalysisResult entity = stubEntity();
        Mockito.when(csvAnalysisService.getAnalysisById(1L)).thenReturn(Optional.of(entity));
        Mockito.when(mapper.toResponse(Mockito.any())).thenReturn(stubResponse());

        mockMvc.perform(get("/api/history/1"))
                .andExpect(status().isOk());
    }

    @Test
    void delete_returnsOk() throws Exception {
        mockMvc.perform(delete("/api/history/1"))
                .andExpect(status().isOk());
    }

    @Test
    void cancel_returnsOk() throws Exception {
        mockMvc.perform(post("/api/cancel/sess-1"))
                .andExpect(status().isOk());
    }
}


