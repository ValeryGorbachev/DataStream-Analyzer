import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/upload',
    pathMatch: 'full'
  },
  {
    path: 'upload',
    loadComponent: () => import('./components/file-upload/file-upload.component').then(m => m.FileUploadComponent)
  },
  {
    path: 'history',
    loadComponent: () => import('./components/analysis-history/analysis-history.component').then(m => m.AnalysisHistoryComponent)
  },
  {
    path: 'analysis/:id',
    loadComponent: () => import('./components/analysis-details/analysis-details.component').then(m => m.AnalysisDetailsComponent)
  }
];
