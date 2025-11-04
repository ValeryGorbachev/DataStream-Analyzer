import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { FormsModule } from '@angular/forms';

import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';

import { AnalysisResult, AnalysisState } from '../../models/analysis-result.model';
import * as AnalysisActions from '../../store/analysis.actions';
import * as AnalysisSelectors from '../../store/analysis.selectors';

@Component({
  selector: 'app-analysis-history',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    TableModule,
    ButtonModule,
    FormsModule,
    CardModule,
    TagModule,
    ConfirmDialogModule,
    ToastModule,
    TooltipModule
  ],
  providers: [ConfirmationService, MessageService],
  template: `
    <div class="container">
      <div style="margin: 0 0 12px 0; display: flex; gap: 12px; align-items: center;">
        <input 
          type="text" 
          class="p-inputtext p-component" 
          placeholder="Поиск по имени файла..." 
          [(ngModel)]="fileNameFilter" 
          (input)="applyFilter()" 
          style="width: 320px;" />
      </div>
      <p-card header="История анализов">
        <p-table 
          [value]="(rows$ | async) || []" 
          [loading]="loading$ | async"
          [paginator]="true" 
          [rows]="5"
          [showCurrentPageReport]="true"
          currentPageReportTemplate="Показано {first} - {last} из {totalRecords} записей"
          [rowsPerPageOptions]="[5, 10, 20]"
          styleClass="p-datatable-sm"
          [rowTrackBy]="trackById">
          
          <ng-template pTemplate="header">
            <tr>
              <th>Имя файла</th>
              <th>Размер файла</th>
              <th>Время анализа</th>
              <th>Длительность анализа</th>
              <th>Записей</th>
              <th>Среднее значение</th>
              <th>Стандартное отклонение</th>
              <th>Действия</th>
            </tr>
          </ng-template>
          
          <ng-template pTemplate="body" let-analysis>
            <tr>
              <td>
                <div class="file-name">
                  <i class="pi pi-file" style="margin-right: 8px;"></i>
                  {{ analysis.fileName }}
                </div>
              </td>
              <td>{{ formatFileSize(analysis.fileSize) }}</td>
              <td>{{ formatDate(analysis.analysisTime) }}</td>
              <td>{{ formatDuration(analysis.durationMillis) }}</td>
             
              <td>
                <p-tag [value]="(analysis.recordCount | number) || '0'" severity="info"></p-tag>
              </td>
              <td>{{ analysis.averageValue | number:'1.2-2' }}</td>
              <td>{{ analysis.standardDeviation | number:'1.2-2' }}</td>
              <td>
                <div class="action-buttons">
                  <a [routerLink]="['/analysis', analysis.id]" style="text-decoration: none;">
                    <p-button 
                      icon="pi pi-eye" 
                      severity="info"
                      size="small"
                      pTooltip="Просмотреть детали">
                    </p-button>
                  </a>
                  <p-button 
                    icon="pi pi-trash" 
                    severity="danger"
                    size="small"
                    (onClick)="confirmDelete(analysis)"
                    pTooltip="Удалить анализ">
                  </p-button>
                </div>
              </td>
            </tr>
          </ng-template>
          
          <ng-template pTemplate="emptymessage">
            <tr>
              <td colspan="7" class="text-center">
                <div class="empty-state">
                  <i class="pi pi-inbox" style="font-size: 3rem; color: #ccc;"></i>
                  <p>Нет данных для отображения</p>
                  <p-button 
                    label="Загрузить файл" 
                    icon="pi pi-upload"
                    [routerLink]="['/upload']">
                  </p-button>
                </div>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </p-card>
      
      <p-confirmDialog></p-confirmDialog>
      <p-toast></p-toast>
    </div>
  `,
  styles: [`
    .file-name {
      display: flex;
      align-items: center;
    }
    
    .action-buttons {
      display: flex;
      gap: 5px;
    }
    
    .empty-state {
      text-align: center;
      padding: 40px;
      color: #6c757d;
    }
    
    .empty-state p {
      margin: 10px 0;
    }
    
    .text-center {
      text-align: center;
    }
  `]
})
export class AnalysisHistoryComponent implements OnInit {
  results$: Observable<AnalysisResult[]>;
  loading$: Observable<boolean>;
  fileNameFilter = '';
  rows$: Observable<AnalysisResult[]>;

  constructor(
    private store: Store<{ analysis: AnalysisState }>,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {
    this.results$ = this.store.select(AnalysisSelectors.selectResults);
    this.loading$ = this.store.select(AnalysisSelectors.selectLoading);
    this.rows$ = this.results$.pipe(map(list => Array.isArray(list) ? [...list] : []));
  }

  ngOnInit() {
    this.store.dispatch(AnalysisActions.loadAnalysisHistory({ page: 0, size: 10 }));
  }

  applyFilter() {
    this.store.dispatch(AnalysisActions.loadAnalysisHistory({ fileName: this.fileNameFilter, page: 0, size: 10 }));
  }

  trackById(index: number, item: AnalysisResult) {
    return item.id;
  }

  confirmDelete(analysis: AnalysisResult) {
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
          this.store.dispatch(AnalysisActions.loadAnalysisHistory({ fileName: this.fileNameFilter, page: 0, size: 10 }));
        }, 100);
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
  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleString('ru-RU');
  }
}
