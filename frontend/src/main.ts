(window as any).global = window;
(window as any).process = { env: {} };
(window as any).Buffer = [];

import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { provideRouter } from '@angular/router';
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { provideHttpClient } from '@angular/common/http';
import { importProvidersFrom } from '@angular/core';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

import { routes } from './app/app.routes';
import { analysisReducer } from './app/store/analysis.reducer';
import { AnalysisEffects } from './app/store/analysis.effects';

bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(routes),
    provideHttpClient(),
    provideStore({ analysis: analysisReducer }),
    provideEffects([AnalysisEffects]),
    provideStoreDevtools({
      maxAge: 25,
      logOnly: false,
    }),
    importProvidersFrom(BrowserAnimationsModule)
  ]
}).catch(err => console.error(err));
