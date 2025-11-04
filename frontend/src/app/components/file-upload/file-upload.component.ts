import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Observable, Subject, takeUntil } from 'rxjs';

import { FileUploadModule } from 'primeng/fileupload';
import { ButtonModule } from 'primeng/button';
import { ProgressBarModule } from 'primeng/progressbar';
import { MessageModule } from 'primeng/message';
import { CardModule } from 'primeng/card';
import { DividerModule } from 'primeng/divider';
import { RouterModule } from '@angular/router';

import { AnalysisState } from '../../models/analysis-result.model';
import { WebSocketService } from '../../services/websocket.service';
import * as AnalysisActions from '../../store/analysis.actions';
import * as AnalysisSelectors from '../../store/analysis.selectors';

@Component({
  selector: 'app-file-upload',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    FileUploadModule,
    ButtonModule,
    ProgressBarModule,
    MessageModule,
    CardModule,
    DividerModule
  ],
  template: `
    <div class="container">
      <p-card header="Загрузка и анализ CSV файла">
        <div class="upload-section">
          <p-fileUpload 
            name="file" 
            accept=".csv"
            [customUpload]="true"
            (uploadHandler)="onCustomUpload($event)"
            (onSelect)="onFileSelect($event)"
            (onClear)="onClear()"   
            [multiple]="false"
            [auto]="false"
            [showUploadButton]="!hasValidationError"
            [showCancelButton]="!hasValidationError"
            chooseLabel="Выбрать файл"
            uploadLabel="Анализировать"
            cancelLabel="Отмена"
            [disabled]="(isAnalyzing$ | async)">
          </p-fileUpload>
          
          <div class="file-info" *ngIf="selectedFile">
            <p><strong>Файл:</strong> {{ selectedFile.name }}</p>
            <p><strong>Размер:</strong> {{ formatFileSize(selectedFile.size) }}</p>
            <p><strong>Тип:</strong> {{ selectedFile.type }}</p>
          </div>
        </div>

        <p-divider></p-divider>

         <div class="progress-section" *ngIf="isAnalyzing$ | async">
           <h4>Прогресс анализа</h4>
           <div class="progress-bar-container">
             <div class="progress-bar">
               <div class="progress-bar-fill" [style.width.%]="(progress$ | async)?.progress || 0"></div>
             </div>
             <div class="progress-bar-label">
               <span>{{ (progress$ | async)?.progress || 0 }}%</span>
             </div>
           </div>
           <p class="progress-message" *ngIf="progress$ | async as progress">
             {{ progress.message }}
           </p>
         </div>

         <div class="result-section" *ngIf="currentAnalysis$ | async as analysis">
           <h4>Результаты анализа</h4>
           <div class="result-stats-grid">
             <div class="result-stat-card">
               <div class="result-stat-icon">
                 <i class="pi pi-list"></i>
               </div>
               <div class="result-stat-content">
                 <div class="result-stat-value">{{ analysis.recordCount | number }}</div>
                 <div class="result-stat-label">Записей обработано</div>
               </div>
             </div>
             <div class="result-stat-card">
               <div class="result-stat-icon">
                 <i class="pi pi-arrow-down"></i>
               </div>
               <div class="result-stat-content">
                 <div class="result-stat-value">{{ analysis.minValue | number:'1.2-2' }}</div>
                 <div class="result-stat-label">Минимальное значение</div>
               </div>
             </div>
             <div class="result-stat-card">
               <div class="result-stat-icon">
                 <i class="pi pi-arrow-up"></i>
               </div>
               <div class="result-stat-content">
                 <div class="result-stat-value">{{ analysis.maxValue | number:'1.2-2' }}</div>
                 <div class="result-stat-label">Максимальное значение</div>
               </div>
             </div>
             <div class="result-stat-card">
               <div class="result-stat-icon">
                 <i class="pi pi-chart-line"></i>
               </div>
               <div class="result-stat-content">
                 <div class="result-stat-value">{{ analysis.averageValue | number:'1.2-2' }}</div>
                 <div class="result-stat-label">Среднее значение</div>
               </div>
             </div>
             <div class="result-stat-card">
               <div class="result-stat-icon">
                 <i class="pi pi-chart-bar"></i>
               </div>
               <div class="result-stat-content">
                 <div class="result-stat-value">{{ analysis.standardDeviation | number:'1.2-2' }}</div>
                 <div class="result-stat-label">Стандартное отклонение</div>
               </div>
             </div>
             <div class="result-stat-card">
               <div class="result-stat-icon">
                 <i class="pi pi-times"></i>
               </div>
               <div class="result-stat-content">
                 <div class="result-stat-value">{{ analysis.skippedRecords | number }}</div>
                 <div class="result-stat-label">Пропущено записей</div>
               </div>
             </div>
             <div class="result-stat-card">
               <div class="result-stat-icon">
                 <i class="pi pi-star"></i>
               </div>
               <div class="result-stat-content">
                 <div class="result-stat-value">{{ analysis.uniqueValues | number }}</div>
                 <div class="result-stat-label">Уникальных значений</div>
               </div>
             </div>
            <div class="result-stat-card" *ngIf="analysis.durationMillis !== undefined">
              <div class="result-stat-icon">
                <i class="pi pi-clock"></i>
              </div>
              <div class="result-stat-content">
                <div class="result-stat-value">{{ formatDuration(analysis.durationMillis) }}</div>
                <div class="result-stat-label">Длительность анализа</div>
              </div>
            </div>
           </div>

           <p-divider></p-divider>

           <div class="additional-info">
             <h4>Дополнительная информация</h4>
             <div class="info-cards">
               <div class="info-card">
                 <h5>Качество данных</h5>
                 <p>Процент успешных записей: 
                   <span class="quality-badge" [class.high]="getSuccessRate(analysis) > 90" 
                         [class.medium]="getSuccessRate(analysis) >= 70 && getSuccessRate(analysis) <= 90"
                         [class.low]="getSuccessRate(analysis) < 70">
                     {{ getSuccessRate(analysis) }}%
                   </span>
                 </p>
               </div>
               
               <div class="info-card">
                 <h5>Разброс данных</h5>
                 <p>Коэффициент вариации: 
                   <strong>{{ getCoefficientOfVariation(analysis) | number:'1.2-2' }}%</strong>
                 </p>
               </div>

               <div class="info-card">
                 <h5>Время анализа</h5>
                <p>
                  {{ formatTime(analysis.analysisTime) }}
                </p>
               </div>
             </div>
           </div>
         </div>

        <div class="error-container" *ngIf="error$ | async as error">
          <div class="error-messages">
            <p-messages
                [value]="[{ severity: 'error', summary: 'Ошибка:', detail: error }]"
                [closable]="true"
                (onClose)="clearError()">
            </p-messages >
          </div>
        </div>
      </p-card>
    </div>
  `,
  styles: [`
    .upload-section {
      margin-bottom: 20px;
    }
    
    .file-info {
      margin-top: 15px;
      padding: 15px;
      background-color: #f8f9fa;
      border-radius: 6px;
      border: 1px solid #dee2e6;
    }
    
    .file-info p {
      margin: 5px 0;
    }
    
    .progress-section {
      margin: 20px 0;
    }
    
    .progress-bar-container {
      margin: 15px 0;
    }
    
    .progress-bar {
      width: 100%;
      height: 24px;
      background-color: #e9ecef;
      border-radius: 12px;
      overflow: hidden;
      position: relative;
    }
    
    .progress-bar-fill {
      height: 100%;
      background: linear-gradient(90deg, #007bff 0%, #0056b3 100%);
      transition: width 0.3s ease;
      border-radius: 12px;
    }
    
    .progress-bar-label {
      text-align: center;
      margin-top: 5px;
      font-weight: 600;
      color: #007bff;
    }
    
    .progress-message {
      margin-top: 10px;
      font-style: italic;
      color: #6c757d;
    }
    
    .result-section {
      margin-top: 20px;
    }
    
    .result-stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      margin: 20px 0;
    }
    
    .result-stat-card {
      display: flex;
      align-items: center;
      padding: 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border-radius: 10px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }
    
    .result-stat-icon {
      font-size: 2rem;
      margin-right: 15px;
      opacity: 0.8;
    }
    
    .result-stat-content {
      flex: 1;
    }
    
    .result-stat-value {
      font-size: 1.8rem;
      font-weight: bold;
      margin-bottom: 5px;
    }
    
    .result-stat-label {
      font-size: 0.9rem;
      opacity: 0.9;
    }
    
    .additional-info {
      margin-top: 20px;
    }
    
    .info-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 15px;
      margin-top: 15px;
    }
    
    .info-card {
      padding: 15px;
      background-color: #f8f9fa;
      border-radius: 8px;
      border: 1px solid #dee2e6;
    }
    
    .info-card h5 {
      margin-top: 0;
      margin-bottom: 10px;
      color: #495057;
      font-size: 1rem;
    }
    
    .info-card p {
      margin: 5px 0;
      color: #6c757d;
      font-size: 0.95rem;
    }
    
    .quality-badge {
      padding: 4px 12px;
      border-radius: 12px;
      font-weight: bold;
      font-size: 0.9rem;
    }
    
    .quality-badge.high {
      background-color: #d4edda;
      color: #155724;
    }
    
    .quality-badge.medium {
      background-color: #fff3cd;
      color: #856404;
    }
    
    .quality-badge.low {
      background-color: #f8d7da;
      color: #721c24;
    }
    
    .action-buttons {
      display: flex;
      gap: 10px;
      margin-top: 20px;
    }
    
    .error-container {
      margin-top: 20px;
    }
    
    .error-message {
      position: relative;
    }
    
    .error-icon {
      position: absolute;
      top: 10px;
      right: 10px;
      cursor: pointer;
      z-index: 10;
      font-size: 1.2rem;
      color: #dc3545;
      opacity: 0.8;
    }
    
    .error-icon:hover {
      opacity: 1;
    }
  `]
})
export class FileUploadComponent implements OnInit, OnDestroy {
  selectedFile: File | null = null;
  private destroy$ = new Subject<void>();
  private sessionId = '';
  hasValidationError = false;
  private isCancelled = false;
  // Селекторы
  isAnalyzing$: Observable<boolean>;
  progress$: Observable<any>;
  currentAnalysis$: Observable<any>;
  error$: Observable<string | null>;

  constructor(
    private store: Store<{ analysis: AnalysisState }>,
    private webSocketService: WebSocketService
  ) {
    this.isAnalyzing$ = this.store.select(AnalysisSelectors.selectIsAnalyzing);
    this.progress$ = this.store.select(AnalysisSelectors.selectProgress);
    this.currentAnalysis$ = this.store.select(AnalysisSelectors.selectCurrentAnalysis);
    this.error$ = this.store.select(AnalysisSelectors.selectError);
  }

  ngOnInit() {
    // Подписываемся на прогресс через WebSocket
    this.progress$.pipe(takeUntil(this.destroy$)).subscribe(progress => {
      if (progress) {
        console.log('Progress:', progress);
      }
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
    this.webSocketService.disconnect();
  }

  onFileSelect(event: any) {
    const file = event.files[0];
    
    // Проверка на наличие файла
    if (!file) {
      this.store.dispatch(AnalysisActions.uploadFileFailure({ 
        error: 'Файл не выбран' 
      }));
      this.hasValidationError = true;
      this.selectedFile = null;
      return;
    }
    
    // Проверка расширения файла
    if (!file.name.toLowerCase().endsWith('.csv')) {
      this.store.dispatch(AnalysisActions.uploadFileFailure({ 
        error: 'Поддерживаются только CSV файлы. Пожалуйста, выберите файл с расширением .csv' 
      }));
      this.hasValidationError = true;
      this.selectedFile = null;
      return;
    }
    
    // Проверка размера файла (50MB)
    const maxSize = 50 * 1024 * 1024; // 50MB
    if (file.size > maxSize) {
      this.store.dispatch(AnalysisActions.uploadFileFailure({ 
        error: `Размер файла превышает 50MB. Текущий размер: ${this.formatFileSize(file.size)}` 
      }));
      this.hasValidationError = true;
      this.selectedFile = null;
      return;
    }
    
    // Проверка на пустой файл
    if (file.size === 0) {
      this.store.dispatch(AnalysisActions.uploadFileFailure({ 
        error: 'Файл пуст. Пожалуйста, выберите файл с данными' 
      }));
      this.hasValidationError = true;
      this.selectedFile = null;
      return;
    }
    
    // Все проверки пройдены
    this.selectedFile = file;
    this.hasValidationError = false;
    this.store.dispatch(AnalysisActions.clearError());
    this.store.dispatch(AnalysisActions.updateProgress({
      progress: { progress: 0, message: '', status: 'idle' }
    }));
  }

  onFileUpload(event: any) {
    if (!this.selectedFile) return;

    this.isCancelled = false;  // <-- сброс флага перед новым анализом
    this.sessionId = this.generateSessionId();

    this.webSocketService.disconnect();
    this.webSocketService.connect(this.sessionId).subscribe();

    this.store.dispatch(AnalysisActions.updateProgress({
      progress: { progress: 0, message: 'Подготовка к анализу...', status: 'STARTED' }
    }));

    this.webSocketService.getProgress()
        .pipe(takeUntil(this.destroy$))
        .subscribe(progress => {
          this.store.dispatch(AnalysisActions.updateProgress({
            progress: progress ?? { progress: 0, message: '', status: 'idle' }
          }));
        });

    // Проверяем флаг отмены перед диспатчем
    if (!this.isCancelled) {
      this.store.dispatch(AnalysisActions.startAnalysis());
      this.store.dispatch(AnalysisActions.uploadFile({
        file: this.selectedFile,
        sessionId: this.sessionId
      }));
    }
  }

  private async checkServerConnection(): Promise<boolean> {
    try {
      const response = await fetch('http://localhost:8080/api/checkConnection', {
        method: 'GET',
        signal: AbortSignal.timeout(5000) // 5 секунд таймаут
      });
      return response.ok;
    } catch (error: any) {
      console.error('Server connection check failed:', error);
      return false;
    }
  }

  onCustomUpload(event: { files: File[] }) {
    this.selectedFile = event.files?.[0] ?? null;
    if (!this.selectedFile || this.hasValidationError) return;

    this.onFileUpload(null);
  }

  onClear() {
    this.hasValidationError = false;
    this.selectedFile = null;

    this.isCancelled = true;  // <-- ставим флаг отмены

    if (this.sessionId) {
      this.store.dispatch(AnalysisActions.cancelAnalysis({ sessionId: this.sessionId }));
    }

    this.webSocketService.disconnect();
    this.store.dispatch(AnalysisActions.completeAnalysis());
  }


  deleteAnalysis(id: number) {
    this.store.dispatch(AnalysisActions.deleteAnalysis({ id }));
    this.store.dispatch(AnalysisActions.completeAnalysis());
  }

  clearError() {
    this.store.dispatch(AnalysisActions.clearError());
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  getSuccessRate(analysis: any): number {
    const total = analysis.recordCount + analysis.skippedRecords;
    return total > 0 ? Math.round((analysis.recordCount / total) * 100) : 0;
  }

  getCoefficientOfVariation(analysis: any): number {
    return analysis.averageValue !== 0 ? 
      (analysis.standardDeviation / analysis.averageValue) * 100 : 0;
  }

  formatTime(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleString('ru-RU');
  }

  formatDuration(ms?: number): string {
    if (!ms && ms !== 0) return '';
    const s = Math.floor(ms / 1000);
    const millis = ms % 1000;
    const minutes = Math.floor(s / 60);
    const seconds = s % 60;
    if (minutes > 0) {
      return `${minutes} мин ${seconds}.${String(millis).padStart(3, '0')} с`;
    }
    return `${seconds}.${String(millis).padStart(3, '0')} с`;
  }

  private generateSessionId(): string {
    return 'session_' + Math.random().toString(36).substr(2, 9);
  }
}
