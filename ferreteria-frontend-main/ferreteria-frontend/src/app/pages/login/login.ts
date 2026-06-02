import { Component, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';

/**
 * Componente que gestiona el inicio de sesión de la aplicación.
 * Permite a los usuarios autenticarse ingresando su nombre de usuario y contraseña.
 */
@Component({
    selector: 'app-login',
    standalone: true,
    imports: [FormsModule, CommonModule],
    templateUrl: './login.html',
    styleUrl: './login.css'
})
export class Login implements OnInit {
    /** Señal que almacena el nombre de usuario ingresado en el formulario. */
    username = signal('');

    /** Señal que almacena la contraseña ingresada en el formulario. */
    password = signal('');

    /** Señal para almacenar y mostrar mensajes de error durante el proceso de inicio de sesión. */
    errorMessage = signal('');

    /** Señal que indica si hay un proceso de inicio de sesión en curso (estado de carga). */
    isLoading = signal(false);

    /**
     * Crea una instancia del componente Login.
     * @param authService Servicio de autenticación para gestionar el estado de sesión del usuario.
     */
    constructor(private authService: AuthService) { }

    /**
     * Método del ciclo de vida que se ejecuta al inicializar el componente.
     * Limpia cualquier sesión residual para asegurar que el usuario comience desde cero y no se muestre la navegación interna.
     */
    ngOnInit() {
        // Limpiamos cualquier sesión residual para que no se muestre el Sidebar general
        if (this.authService.isLoggedIn()) {
            this.authService.logout();
        }
    }

    /**
     * Intenta autenticar al usuario utilizando las credenciales proporcionadas.
     * Valida los campos, interactúa con el servicio de autenticación y maneja los diferentes
     * estados de respuesta y posibles errores (como credenciales incorrectas o errores de conexión).
     * 
     * @returns Una promesa que se resuelve cuando se completa el intento de inicio de sesión.
     */
    async login() {
        if (!this.username() || !this.password()) {
            this.errorMessage.set('Por favor ingrese usuario y contrasena');
            return;
        }

        this.errorMessage.set('');
        this.isLoading.set(true);

        try {
            const success = await this.authService.login(this.username(), this.password());
            if (!success) {
                this.errorMessage.set('Usuario o contrasena incorrectos');
            }
        } catch (error: any) {
            if (error?.status === 401) {
                this.errorMessage.set(error.error?.message || 'Usuario o contrasena incorrectos');
            } else if (error?.status === 0 || error?.status === 503) {
                this.errorMessage.set('No se pudo conectar con el servidor. Verifique su conexion.');
            } else {
                this.errorMessage.set('Error al iniciar sesion. Intente nuevamente.');
            }
        } finally {
            this.isLoading.set(false);
        }
    }
}
