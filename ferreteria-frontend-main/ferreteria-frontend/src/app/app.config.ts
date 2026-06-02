import { ApplicationConfig, provideBrowserGlobalErrorListeners, isDevMode } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { provideHttpClient } from '@angular/common/http';

import { routes } from './app.routes';
import { provideServiceWorker } from '@angular/service-worker';

/**
 * Configuración principal de la aplicación Angular.
 *
 * Define los proveedores globales del sistema incluyendo:
 * - Listeners globales para errores del navegador.
 * - El enrutador con las rutas definidas en `app.routes.ts`.
 * - El cliente HTTP para las peticiones al backend.
 * - La configuración de gráficos (ng2-charts) con las opciones por defecto.
 * - El Service Worker para funcionalidades offline/PWA (habilitado solo en modo producción).
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(),
    provideCharts(withDefaultRegisterables()),
    provideServiceWorker('ngsw-worker.js', {
      enabled: true,
      registrationStrategy: 'registerWhenStable:30000'
    })
  ]
};
