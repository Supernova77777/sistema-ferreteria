import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { API_BASE } from '../../config/api.base';

/** Tipo que define los roles posibles de un usuario en el sistema. */
export type UserRole = 'admin' | 'administrator' | 'employee' | null;

/**
 * Interfaz que representa la estructura de un usuario del sistema.
 */
export interface User {
    /** Identificador único del usuario en la base de datos. */
    id?: number;
    /** Nombre de usuario para iniciar sesión. */
    username: string;
    /** Contraseña del usuario (opcional al recuperar del backend). */
    password?: string;
    /** Rol del usuario que determina sus permisos en la aplicación. */
    role: UserRole;
    /** Nombre completo o de presentación del usuario. */
    name: string;
    /** Número de teléfono del usuario (opcional). */
    phone?: string;
}

/**
 * Servicio de autenticación y gestión de usuarios.
 *
 * Proporciona funcionalidades para iniciar y cerrar sesión, gestionar la sesión activa
 * a través de señales de Angular, así como operaciones CRUD de usuarios contra la API del backend.
 * Persiste la sesión del usuario en `localStorage` para mantenerla entre recargas de página.
 */
@Injectable({
    providedIn: 'root'
})
export class AuthService {
    /** Señal reactiva que mantiene el usuario actualmente autenticado, o `null` si no hay sesión activa. */
    currentUser = signal<User | null>(null);

    /** URL base de la API de autenticación en el backend. */
    private apiUrl = `${API_BASE}/auth`;

    /**
     * Constructor del servicio. Inyecta las dependencias del router y el cliente HTTP,
     * e inicializa la sesión del usuario desde el almacenamiento local.
     * @param {Router} router - Enrutador de Angular para redireccionar al usuario.
     * @param {HttpClient} http - Cliente HTTP para comunicarse con la API del backend.
     */
    constructor(private router: Router, private http: HttpClient) {
        this.initializeUserSession();
    }

    /**
     * Inicializa la sesión del usuario leyendo los datos guardados en `localStorage`.
     * Si existen datos válidos, actualiza la señal `currentUser`.
     * @private
     */
    private initializeUserSession() {
        const storedUser = localStorage.getItem('ferreteria_current_user');
        if (storedUser) {
            try {
                this.currentUser.set(JSON.parse(storedUser));
            } catch (e) {
                console.error("Error parsing stored user");
            }
        }
    }

    /**
     * Obtiene la lista completa de usuarios registrados en el sistema desde el backend.
     * @returns {Promise<User[]>} Promesa que resuelve con el arreglo de usuarios, o vacío si ocurre un error.
     */
    async getUsers(): Promise<User[]> {
        try {
            return await firstValueFrom(this.http.get<User[]>(`${this.apiUrl}/users`));
        } catch (error) {
            console.error('Error fetching users', error);
            return [];
        }
    }

    /**
     * Crea un nuevo usuario en el sistema mediante una petición POST al backend.
     * @param {User} user - Objeto con los datos del usuario a crear.
     * @returns {Promise<boolean>} Promesa que resuelve con `true` si el usuario fue creado exitosamente, `false` si ocurrió un error.
     */
    async addUser(user: User) {
        try {
            await firstValueFrom(this.http.post<User>(`${this.apiUrl}/users`, user));
            return true;
        } catch (error: any) {
            console.error('Error adding user', error);
            if (error.error && error.error.message) {
                alert('Error: ' + error.error.message);
            }
            return false;
        }
    }

    /**
     * Actualiza los datos de un usuario existente en el backend.
     * Si el usuario editado es el que está actualmente autenticado, actualiza también la sesión local.
     * @param {number | undefined} id - El identificador del usuario a actualizar.
     * @param {User} updatedUser - Objeto con los nuevos datos del usuario.
     * @returns {Promise<boolean>} Promesa que resuelve con `true` si la actualización fue exitosa, `false` si el ID es inválido.
     */
    async updateUser(id: number | undefined, updatedUser: User) {
        if (!id) return false;
        const result = await firstValueFrom(this.http.put<User>(`${this.apiUrl}/users/${id}`, updatedUser));

        const current = this.currentUser();
        if (current && current.id === id) {
            const safeUser = { ...result };
            delete safeUser.password;
            this.currentUser.set(safeUser);
            localStorage.setItem('ferreteria_current_user', JSON.stringify(safeUser));
        }
        return true;
    }

    /**
     * Elimina un usuario del sistema por su identificador.
     * @param {number | undefined} id - El identificador del usuario a eliminar.
     * @returns {Promise<boolean>} Promesa que resuelve con `true` si la eliminación fue exitosa, `false` si el ID es inválido.
     */
    async deleteUser(id: number | undefined) {
        if (!id) return false;
        await firstValueFrom(this.http.delete(`${this.apiUrl}/users/${id}`));
        return true;
    }

    /**
     * Autentica un usuario contra el backend y establece la sesión activa.
     * Redirige al usuario según su rol: administradores al dashboard, empleados al inventario.
     * @param {string} username - Nombre de usuario.
     * @param {string} password - Contraseña del usuario.
     * @returns {Promise<boolean>} Promesa que resuelve con `true` si el login fue exitoso.
     * @throws {Error} Lanza un error si la petición al backend falla (credenciales inválidas, etc.).
     */
    async login(username: string, password: string): Promise<boolean> {
        const user = await firstValueFrom(this.http.post<User>(`${this.apiUrl}/login`, { username, password }));

        this.currentUser.set(user);
        localStorage.setItem('ferreteria_current_user', JSON.stringify(user));

        if (user.role === 'admin' || user.role === 'administrator') {
            this.router.navigate(['/dashboard']);
        } else {
            this.router.navigate(['/inventory']);
        }
        return true;
    }

    /**
     * Cierra la sesión del usuario actualmente autenticado.
     * Notifica al backend, limpia la señal y el almacenamiento local, y redirige al login.
     * @returns {Promise<void>} Promesa que se resuelve al finalizar el proceso de logout.
     */
    async logout() {
        const current = this.currentUser();
        if (current && current.id) {
            try {
                await firstValueFrom(this.http.post(`${this.apiUrl}/logout/${current.id}`, {}));
            } catch(e) {
                console.error("Error logging out from backend", e);
            }
        }
        this.currentUser.set(null);
        localStorage.removeItem('ferreteria_current_user');
        this.router.navigate(['/login']);
    }

    /**
     * Verifica si hay un usuario con sesión activa en la aplicación.
     * @returns {boolean} `true` si existe un usuario autenticado, `false` de lo contrario.
     */
    isLoggedIn() {
        return this.currentUser() !== null;
    }

    /**
     * Comprueba si el usuario autenticado posee alguno de los roles permitidos.
     * @param {UserRole[]} allowedRoles - Arreglo de roles permitidos a verificar.
     * @returns {boolean | null} `true` si el usuario tiene uno de los roles permitidos, `false` o `null` de lo contrario.
     */
    hasRole(allowedRoles: UserRole[]) {
        const user = this.currentUser();
        return user && allowedRoles.includes(user.role);
    }
}
