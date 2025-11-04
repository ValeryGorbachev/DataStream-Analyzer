import { createReducer, on } from '@ngrx/store';
import { AnalysisState } from '../models/analysis-result.model';
import * as AnalysisActions from './analysis.actions';

export const initialState: AnalysisState = {
  results: [],
  currentAnalysis: null,
  loading: false,
  error: null,
  progress: null,
  isAnalyzing: false
};

export const analysisReducer = createReducer(
  initialState,

  on(AnalysisActions.uploadFile, (state) => ({
    ...state,
    loading: true,
    error: null,
    isAnalyzing: true
  })),
  
  on(AnalysisActions.uploadFileSuccess, (state, { result }) => ({
    ...state,
    loading: false,
    error: null,
    isAnalyzing: false,
    currentAnalysis: result,
    results: [result, ...state.results]
  })),
  
  on(AnalysisActions.uploadFileFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
    isAnalyzing: false
  })),
  
  on(AnalysisActions.loadAnalysisHistory, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  
  on(AnalysisActions.loadAnalysisHistorySuccess, (state, { results }) => ({
    ...state,
    loading: false,
    error: null,
    results
  })),
  
  on(AnalysisActions.loadAnalysisHistoryFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),
  

  on(AnalysisActions.loadAnalysisDetails, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  
  on(AnalysisActions.loadAnalysisDetailsSuccess, (state, { result }) => ({
    ...state,
    loading: false,
    error: null,
    currentAnalysis: result
  })),
  
  on(AnalysisActions.loadAnalysisDetailsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),
  

  on(AnalysisActions.deleteAnalysis, (state) => ({
    ...state,
    error: null
  })),
  
  on(AnalysisActions.deleteAnalysisSuccess, (state, { id }) => ({
    ...state,
    loading: false,
    error: null,
    results: state.results.filter(result => result.id !== id).slice(0, 10),
    currentAnalysis: null
  })),
  
  on(AnalysisActions.deleteAnalysisFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),
  

  on(AnalysisActions.updateProgress, (state, { progress }) => ({
    ...state,
    progress
  })),
  
  on(AnalysisActions.startAnalysis, (state) => ({
    ...state,
    isAnalyzing: true,
    progress: null
  })),
  
  on(AnalysisActions.completeAnalysis, (state) => ({
    ...state,
    isAnalyzing: false,
    progress: null,
    currentAnalysis: null
  })),
  
  on(AnalysisActions.cancelAnalysis, (state) => ({
    ...state,
    isAnalyzing: false,
    progress: null
  })),
  

  on(AnalysisActions.clearError, (state) => ({
    ...state,
    error: null
  }))
);
