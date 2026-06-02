import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

/**
 * Guard de autenticación para proteger rutas de la aplicación.
 *
 * Verifica si el usuario tiene una sesión activa antes de permitir el acceso a la ruta.
 * Si el usuario no está autenticado, lo redirige automáticamente a la página de inicio de sesión (`/login`).
 *
 * @param {import('@angular/router').ActivatedRouteSnapshot} route - Información de la ruta que se intenta activar.
 * @param {import('@angular/router').RouterStateSnapshot} state - Estado actual del enrutador.
 * @returns {boolean} `true` si el usuario está autenticado y puede acceder a la ruta, `false` si es redirigido al login.
 */
export const authGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    if (authService.isLoggedIn()) {
        return true;
    } else {
        router.navigate(['/login']);
        return false;
    }
};
