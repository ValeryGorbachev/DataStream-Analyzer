import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AnalysisState } from '../models/analysis-result.model';

export const selectAnalysisState = createFeatureSelector<AnalysisState>('analysis');

export const selectResults = createSelector(
  selectAnalysisState,
  (state) => state.results || []
);

export const selectCurrentAnalysis = createSelector(
  selectAnalysisState,
  (state) => state.currentAnalysis
);

export const selectLoading = createSelector(
  selectAnalysisState,
  (state) => state.loading
);

export const selectError = createSelector(
  selectAnalysisState,
  (state) => state.error
);

export const selectProgress = createSelector(
  selectAnalysisState,
  (state) => state.progress
);

export const selectIsAnalyzing = createSelector(
  selectAnalysisState,
  (state) => state.isAnalyzing
);

export const selectAnalysisById = (id: number) => createSelector(
  selectResults,
  (results) => results.find(result => result.id === id)
);
