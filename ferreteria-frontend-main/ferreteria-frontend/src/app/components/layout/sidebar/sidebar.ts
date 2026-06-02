import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

/**
 * Componente que representa la barra lateral (sidebar) de la aplicación.
 * Proporciona enlaces de navegación y opciones de cuenta, incluyendo la función de cierre de sesión.
 */
@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar {
  /**
   * Servicio de autenticación inyectado para gestionar la sesión y operaciones de usuario.
   */
  authService = inject(AuthService);

  /**
   * Referencia al estado o información del usuario actualmente autenticado.
   */
  currentUser = this.authService.currentUser;

  /**
   * Cierra la sesión del usuario actual delegando la acción al servicio de autenticación.
   * @returns {void}
   */
  logout() {
    this.authService.logout();
  }
}
