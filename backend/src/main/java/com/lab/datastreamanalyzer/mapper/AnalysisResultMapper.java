package com.lab.datastreamanalyzer.mapper;

import com.lab.datastreamanalyzer.dto.AnalysisResponse;
import com.lab.datastreamanalyzer.entity.AnalysisResult;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface AnalysisResultMapper {
    AnalysisResponse toResponse(AnalysisResult entity);
}


