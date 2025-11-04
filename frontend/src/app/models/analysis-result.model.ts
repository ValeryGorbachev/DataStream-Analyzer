export interface AnalysisResult {
  id: number;
  fileName: string;
  fileSize: number;
  analysisTime: string;
  recordCount: number;
  minValue: number;
  maxValue: number;
  averageValue: number;
  standardDeviation: number;
  skippedRecords: number;
  uniqueValues: number;
  tempFilePath: string;
  durationMillis?: number;
}

export interface ProgressMessage {
  message: string;
  progress: number;
  status: string;
}

export interface AnalysisState {
  results: AnalysisResult[];
  currentAnalysis: AnalysisResult | null;
  loading: boolean;
  error: string | null;
  progress: ProgressMessage | null;
  isAnalyzing: boolean;
}
