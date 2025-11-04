import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';

import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { DividerModule } from 'primeng/divider';
import { TagModule } from 'primeng/tag';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ProgressSpinnerModule } from 'primeng/progressspinner';

import { AnalysisResult, AnalysisState } from '../../models/analysis-result.model';
import * as AnalysisActions from '../../store/analysis.actions';
import * as AnalysisSelectors from '../../store/analysis.selectors';

@Component({
  selector: 'app-analysis-details',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    CardModule,
    ButtonModule,
    DividerModule,
    TagModule,
    ConfirmDialogModule,
    ToastModule,
    ProgressSpinnerModule
  ],
  providers: [ConfirmationService, MessageService],
  template: `
    <div class="container">
      <div class="header-actions">
        <p-button 
          label="Назад к истории" 
          icon="pi pi-arrow-left"
          [routerLink]="['/history']">
        </p-button>
        <p-button 
          label="Удалить анализ" 
          icon="pi pi-trash"
          severity="danger"
          (onClick)="confirmDelete()">
        </p-button>
      </div>

      <div *ngIf="loading$ | async" class="loading-container">
        <p-progressSpinner></p-progressSpinner>
        <p>Загрузка деталей анализа...</p>
      </div>

      <div *ngIf="currentAnalysis$ | async as analysis; else noData">
        <p-card [header]="'Детали анализа: ' + analysis.fileName">
          <div class="info-section">
            <h4>Основная информация</h4>
            <div class="info-grid">
              <div class="info-item">
                <label>Имя файла:</label>
                <span>{{ analysis.fileName }}</span>
              </div>
              <div class="info-item">
                <label>Размер файла:</label>
                <span>{{ formatFileSize(analysis.fileSize) }}</span>
              </div>
              <div class="info-item">
                <label>Время анализа:</label>
                <span>{{ formatDate(analysis.analysisTime) }}
                </span>
              </div>
              <div class="info-item">
                <label>Временный файл:</label>
                <span>{{ analysis.tempFilePath }}</span>
              </div>
            </div>
          </div>

          <p-divider></p-divider>

          <div class="stats-section">
            <h4>Статистические показатели</h4>
            <div class="stats-grid">
              <div class="stat-card">
                <div class="stat-icon">
                  <i class="pi pi-list"></i>
                </div>
                <div class="stat-content">
                  <div class="stat-value">{{ analysis.recordCount | number }}</div>
                  <div class="stat-label">Всего записей</div>
                </div>
              </div>

              <div class="stat-card">
                <div class="stat-icon">
                  <i class="pi pi-arrow-down"></i>
                </div>
                <div class="stat-content">
                  <div class="stat-value">{{ analysis.minValue | number:'1.2-2' }}</div>
                  <div class="stat-label">Минимальное значение</div>
                </div>
              </div>

              <div class="stat-card">
                <div class="stat-icon">
                  <i class="pi pi-arrow-up"></i>
                </div>
                <div class="stat-content">
                  <div class="stat-value">{{ analysis.maxValue | number:'1.2-2' }}</div>
                  <div class="stat-label">Максимальное значение</div>
                </div>
              </div>

              <div class="stat-card">
                <div class="stat-icon">
                  <i class="pi pi-chart-line"></i>
                </div>
                <div class="stat-content">
                  <div class="stat-value">{{ analysis.averageValue | number:'1.2-2' }}</div>
                  <div class="stat-label">Среднее значение</div>
                </div>
              </div>

              <div class="stat-card">
                <div class="stat-icon">
                  <i class="pi pi-chart-bar"></i>
                </div>
                <div class="stat-content">
                  <div class="stat-value">{{ analysis.standardDeviation | number:'1.2-2' }}</div>
                  <div class="stat-label">Стандартное отклонение</div>
                </div>
              </div>

              <div class="stat-card">
                <div class="stat-icon">
                  <i class="pi pi-times"></i>
                </div>
                <div class="stat-content">
                  <div class="stat-value">{{ analysis.skippedRecords | number }}</div>
                  <div class="stat-label">Пропущено записей</div>
                </div>
              </div>

              <div class="stat-card">
                <div class="stat-icon">
                  <i class="pi pi-star"></i>
                </div>
                <div class="stat-content">
                  <div class="stat-value">{{ analysis.uniqueValues | number }}</div>
                  <div class="stat-label">Уникальных значений</div>
                </div>
              </div>
              <div class="stat-card" *ngIf="analysis.durationMillis !== undefined">
                <div class="stat-icon">
                  <i class="pi pi-clock"></i>
                </div>
                <div class="stat-content">
                  <div class="stat-value">{{ formatDuration(analysis.durationMillis) }}</div>
                  <div class="stat-label">Длительность анализа</div>
                </div>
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
                  <p-tag 
                    [value]="getSuccessRate(analysis) + '%'" 
                    [severity]="getSuccessRate(analysis) > 90 ? 'success' : getSuccessRate(analysis) > 70 ? 'warning' : 'danger'">
                  </p-tag>
                </p>
              </div>
              
              <div class="info-card">
                <h5>Разброс данных</h5>
                <p>Коэффициент вариации: 
                  <strong>{{ getCoefficientOfVariation(analysis) | number:'1.2-2' }}%</strong>
                </p>
              </div>
            </div>
          </div>
        </p-card>
      </div>

      <ng-template #noData>
        <p-card>
          <div class="no-data">
            <i class="pi pi-exclamation-triangle" style="font-size: 3rem; color: #f39c12;"></i>
            <h3>Анализ не найден</h3>
            <p>Запрашиваемый анализ не существует или был удален.</p>
            <p-button 
              label="Вернуться к истории" 
              icon="pi pi-arrow-left"
              [routerLink]="['/history']">
            </p-button>
          </div>
        </p-card>
      </ng-template>

      <p-confirmDialog></p-confirmDialog>
      <p-toast></p-toast>
    </div>
  `,
  styles: [`
    .header-actions {
      display: flex;
      justify-content: space-between;
      margin-bottom: 20px;
    }
    
    .loading-container {
      text-align: center;
      padding: 40px;
    }
    
    .info-section {
      margin-bottom: 20px;
    }
    
    .info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 15px;
      margin-top: 15px;
    }
    
    .info-item {
      display: flex;
      justify-content: space-between;
      padding: 10px;
      background-color: #f8f9fa;
      border-radius: 6px;
      border: 1px solid #dee2e6;
      word-wrap: break-word;
      word-break: break-all;
      overflow-wrap: break-word;
    }
    
    .info-item label {
      font-weight: bold;
      color: #495057;
    }
    
    .stats-section {
      margin: 20px 0;
    }
    
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      margin-top: 20px;
    }
    
    .stat-card {
      display: flex;
      align-items: center;
      padding: 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border-radius: 10px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }
    
    .stat-icon {
      font-size: 2rem;
      margin-right: 15px;
      opacity: 0.8;
    }
    
    .stat-content {
      flex: 1;
    }
    
    .stat-value {
      font-size: 1.8rem;
      font-weight: bold;
      margin-bottom: 5px;
    }
    
    .stat-label {
      font-size: 0.9rem;
      opacity: 0.9;
    }
    
    .additional-info {
      margin-top: 20px;
    }
    
    .info-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 20px;
      margin-top: 15px;
    }
    
    .info-card {
      padding: 20px;
      background-color: #f8f9fa;
      border-radius: 8px;
      border: 1px solid #dee2e6;
    }
    
    .info-card h5 {
      margin-top: 0;
      color: #495057;
    }
    
    .no-data {
      text-align: center;
      padding: 40px;
      color: #6c757d;
    }
    
    .no-data h3 {
      margin: 15px 0;
    }
  `]
})
export class AnalysisDetailsComponent implements OnInit {
  currentAnalysis$: Observable<AnalysisResult | null>;
  loading$: Observable<boolean>;

  constructor(
    private route: ActivatedRoute,
    private store: Store<{ analysis: AnalysisState }>,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {
    this.currentAnalysis$ = this.store.select(AnalysisSelectors.selectCurrentAnalysis);
    this.loading$ = this.store.select(AnalysisSelectors.selectLoading);
  }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.store.dispatch(AnalysisActions.loadAnalysisDetails({ id: +id }));
    }
  }

  confirmDelete() {
    this.currentAnalysis$.subscribe(analysis => {
      if (analysis) {
        this.confirmationService.confirm({
          message: `Вы уверены, что хотите удалить анализ файла "${analysis.fileName}"?`,
          header: 'Подтверждение удаления',
          icon: 'pi pi-exclamation-triangle',
          acceptLabel: 'Да',
          rejectLabel: 'Нет',
          accept: () => {
            this.store.dispatch(AnalysisActions.deleteAnalysis({ id: analysis.id }));
            this.messageService.add({
              severity: 'success',
              summary: 'Успешно',
              detail: 'Анализ удален'
            });
            setTimeout(() => {
              window.location.href = '/history';
            }, 1000);
          }
        });
      }
    });
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleString('ru-RU');
  }

  getSuccessRate(analysis: AnalysisResult): number {
    const total = analysis.recordCount + analysis.skippedRecords;
    return total > 0 ? Math.round((analysis.recordCount / total) * 100) : 0;
  }

  getCoefficientOfVariation(analysis: AnalysisResult): number {
    return analysis.averageValue !== 0 ? 
      (analysis.standardDeviation / analysis.averageValue) * 100 : 0;
  }

  formatDuration(ms?: number): string {
    if (ms === undefined || ms === null) return '';
    const s = Math.floor(ms / 1000);
    const millis = ms % 1000;
    const minutes = Math.floor(s / 60);
    const seconds = s % 60;
    if (minutes > 0) {
      return `${minutes} мин ${seconds}.${String(millis).padStart(3, '0')} с`;
    }
    return `${seconds}.${String(millis).padStart(3, '0')} с`;
  }
}
