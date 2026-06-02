import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../services/auth.service';

/**
 * Componente que representa la barra superior (topbar) de la aplicación.
 * Proporciona funcionalidades de cabecera accesibles globalmente, como el cierre de sesión.
 */
@Component({
  selector: 'app-topbar',
  imports: [CommonModule],
  templateUrl: './topbar.html',
  styleUrl: './topbar.css',
})
export class Topbar {
  /**
   * Servicio de autenticación inyectado para gestionar la sesión del usuario.
   * @type {AuthService}
   */
  authService = inject(AuthService);

  /**
   * Cierra la sesión del usuario actual delegando la acción al servicio de autenticación.
   * 
   * @returns {void} No retorna ningún valor.
   */
  logout() {
    this.authService.logout();
  }
}
