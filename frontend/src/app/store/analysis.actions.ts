import { createAction, props } from '@ngrx/store';
import { AnalysisResult, ProgressMessage } from '../models/analysis-result.model';

export const uploadFile = createAction(
  '[Analysis] Upload File',
  props<{ file: File; sessionId: string }>()
);

export const uploadFileSuccess = createAction(
  '[Analysis] Upload File Success',
  props<{ result: AnalysisResult }>()
);

export const uploadFileFailure = createAction(
  '[Analysis] Upload File Failure',
  props<{ error: string }>()
);

export const loadAnalysisHistory = createAction(
  '[Analysis] Load Analysis History',
  props<{ fileName?: string; page?: number; size?: number }>()
);

export const loadAnalysisHistorySuccess = createAction(
  '[Analysis] Load Analysis History Success',
  props<{ results: AnalysisResult[] }>()
);

export const loadAnalysisHistoryFailure = createAction(
  '[Analysis] Load Analysis History Failure',
  props<{ error: string }>()
);

// Получение деталей анализа
export const loadAnalysisDetails = createAction(
  '[Analysis] Load Analysis Details',
  props<{ id: number }>()
);

export const loadAnalysisDetailsSuccess = createAction(
  '[Analysis] Load Analysis Details Success',
  props<{ result: AnalysisResult }>()
);

export const loadAnalysisDetailsFailure = createAction(
  '[Analysis] Load Analysis Details Failure',
  props<{ error: string }>()
);

export const deleteAnalysis = createAction(
  '[Analysis] Delete Analysis',
  props<{ id: number }>()
);

export const deleteAnalysisSuccess = createAction(
  '[Analysis] Delete Analysis Success',
  props<{ id: number }>()
);

export const deleteAnalysisFailure = createAction(
  '[Analysis] Delete Analysis Failure',
  props<{ error: string }>()
);

export const updateProgress = createAction(
  '[Analysis] Update Progress',
  props<{ progress: ProgressMessage }>()
);

export const startAnalysis = createAction(
  '[Analysis] Start Analysis'
);

export const completeAnalysis = createAction(
  '[Analysis] Complete Analysis'
);

export const cancelAnalysis = createAction(
  '[Analysis] Cancel Analysis',
  props<{ sessionId: string }>()
);

export const clearError = createAction(
  '[Analysis] Clear Error'
);
