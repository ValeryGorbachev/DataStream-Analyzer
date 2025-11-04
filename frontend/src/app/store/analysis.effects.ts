import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { HttpClient, HttpParams } from '@angular/common/http';
import { catchError, map, switchMap, tap } from 'rxjs/operators';
import { of, Subject, takeUntil } from 'rxjs';

import * as AnalysisActions from './analysis.actions';
import { AnalysisResult } from '../models/analysis-result.model';

@Injectable()
export class AnalysisEffects {
    private readonly API_URL = 'http://localhost:8080/api';

    private cancelSubject = new Subject<void>(); // <-- для отмены запроса

    constructor(
        private actions$: Actions,
        private http: HttpClient
    ) {}

    uploadFile$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AnalysisActions.uploadFile),
            switchMap(({ file, sessionId }) => {
                const formData = new FormData();
                formData.append('file', file);
                formData.append('sessionId', sessionId);

                return this.http.post<AnalysisResult>(`${this.API_URL}/analyze`, formData).pipe(
                    takeUntil(this.cancelSubject), // <-- остановка при cancelAnalysis
                    map(result => AnalysisActions.uploadFileSuccess({ result })),
                    catchError(error => of(AnalysisActions.uploadFileFailure({
                        error: error.error?.message || 'Ошибка при загрузке файла'
                    })))
                );
            })
        )
    );

    cancelAnalysis$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AnalysisActions.cancelAnalysis),
            tap(() => this.cancelSubject.next()),
            switchMap(({ sessionId }) =>
                this.http.post(`${this.API_URL}/cancel/${sessionId}`, {}).pipe(
                    map(() => AnalysisActions.completeAnalysis()),
                    catchError(() => of(AnalysisActions.completeAnalysis()))
                )
            )
        )
    );

    loadAnalysisHistory$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AnalysisActions.loadAnalysisHistory),
            switchMap(({ fileName, page = 0, size = 10 }) => {
                let params = new HttpParams().set('page', page).set('size', size);
                if (fileName) params = params.set('fileName', fileName);
                return this.http.get<any>(`${this.API_URL}/history`, { params }).pipe(
                    map(resp => {
                        const results: AnalysisResult[] = resp?.content ?? resp ?? [];
                        return AnalysisActions.loadAnalysisHistorySuccess({ results });
                    }),
                    catchError(error => of(AnalysisActions.loadAnalysisHistoryFailure({
                        error: error.error?.message || 'Ошибка при загрузке истории'
                    })))
                );
            })
        )
    );

    loadAnalysisDetails$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AnalysisActions.loadAnalysisDetails),
            switchMap(({ id }) =>
                this.http.get<AnalysisResult>(`${this.API_URL}/history/${id}`).pipe(
                    map(result => AnalysisActions.loadAnalysisDetailsSuccess({ result })),
                    catchError(error => of(AnalysisActions.loadAnalysisDetailsFailure({
                        error: error.error?.message || 'Ошибка при загрузке деталей анализа'
                    })))
                )
            )
        )
    );

    deleteAnalysis$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AnalysisActions.deleteAnalysis),
            switchMap(({ id }) =>
                this.http.delete(`${this.API_URL}/history/${id}`).pipe(
                    map(() => AnalysisActions.deleteAnalysisSuccess({ id })),
                    catchError(error => of(AnalysisActions.deleteAnalysisFailure({
                        error: error.error?.message || 'Ошибка при удалении анализа'
                    })))
                )
            )
        )
    );
}

