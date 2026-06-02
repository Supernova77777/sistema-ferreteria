import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Sidebar } from './components/layout/sidebar/sidebar';
import { AuthService } from './services/auth.service';
import { CommonModule } from '@angular/common';

/**
 * Componente raíz de la aplicación de Ferretería.
 *
 * Actúa como el contenedor principal que envuelve toda la interfaz de usuario.
 * Integra el componente de barra lateral (`Sidebar`) y el `RouterOutlet` para
 * renderizar dinámicamente las páginas según la ruta activa.
 * Gestiona el estado de autenticación del usuario para controlar la visibilidad
 * de elementos de la interfaz (como la barra lateral) según si hay sesión activa.
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Sidebar, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  /** Servicio de autenticación inyectado para gestionar el estado de la sesión del usuario. */
  authService = inject(AuthService);

  /** Referencia al método que indica si el usuario tiene sesión activa, usada en la plantilla. */
  isLoggedIn = this.authService.isLoggedIn;

  // We can use a computed signal or just the method reference if it triggers change detection
  // For simplicity with signals in templates:
  /** Señal reactiva que contiene los datos del usuario actualmente autenticado. */
  currentUser = this.authService.currentUser;
}
