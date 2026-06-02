import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService, UserRole, User } from '../../services/auth.service';

/**
 * @class Users
 * @description Componente responsable de la gestión de usuarios dentro de la aplicación.
 * Permite visualizar, crear, editar y eliminar usuarios, así como gestionar roles y credenciales.
 */
@Component({
    selector: 'app-users',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './users.html',
    styleUrl: './users.css',
})
export class Users {
    /**
     * @property {import('@angular/core').WritableSignal<boolean>} showUserModal - Señal que controla la visibilidad del modal de usuario (creación/edición).
     */
    showUserModal = signal(false);

    /**
     * @property {import('@angular/core').WritableSignal<string>} modalError - Señal para almacenar y mostrar mensajes de error en el modal.
     */
    modalError = signal('');

    /**
     * @property {import('@angular/core').WritableSignal<string>} modalSuccess - Señal para almacenar y mostrar mensajes de éxito en el modal.
     */
    modalSuccess = signal('');

    /**
     * @property {import('@angular/core').WritableSignal<boolean>} isEditing - Señal que indica si el modal está en modo edición.
     */
    isEditing = signal(false);

    /**
     * @property {import('@angular/core').WritableSignal<string>} originalEditingUsername - Almacena el nombre de usuario original antes de la edición.
     */
    originalEditingUsername = signal('');

    /**
     * @property {import('@angular/core').WritableSignal<number | undefined>} originalEditingId - Almacena el ID del usuario que se está editando.
     */
    originalEditingId = signal<number | undefined>(undefined);

    // Modal de confirmacion de eliminacion
    /**
     * @property {import('@angular/core').WritableSignal<boolean>} showDeleteModal - Señal que controla la visibilidad del modal de confirmación de eliminación.
     */
    showDeleteModal = signal(false);

    /**
     * @property {import('@angular/core').WritableSignal<User | null>} userToDelete - Almacena el usuario seleccionado para ser eliminado.
     */
    userToDelete = signal<User | null>(null);

    /**
     * @property {Object} newUser - Objeto que mantiene el estado del formulario para un nuevo usuario o para edición.
     */
    newUser = {
        name: '',
        username: '',
        password: '',
        role: 'employee' as UserRole,
        phone: ''
    };

    /**
     * @property {import('@angular/core').WritableSignal<User[]>} users - Señal que contiene la lista de usuarios cargados.
     */
    users = signal<User[]>([]);

    /**
     * @property {Set<string>} visiblePasswords - Conjunto que rastrea qué contraseñas de usuarios están visibles actualmente en la interfaz.
     */
    visiblePasswords = new Set<string>();

    /**
     * Crea una instancia del componente Users.
     * @param {AuthService} authService - Servicio de autenticación para gestionar operaciones de usuarios.
     */
    constructor(private authService: AuthService) {
        this.loadUsers();
    }

    /**
     * Carga la lista de usuarios desde el servicio de autenticación y actualiza la señal `users`.
     * @returns {Promise<void>} Promesa que se resuelve cuando los usuarios han sido cargados.
     */
    async loadUsers() {
        const userList = await this.authService.getUsers();
        this.users.set(userList);
    }

    /**
     * Verifica si el usuario actual tiene privilegios de administrador.
     * @returns {boolean} `true` si el usuario es administrador, `false` en caso contrario.
     */
    isAdmin() {
        return this.authService.hasRole(['admin', 'administrator']);
    }

    /**
     * Abre el modal de usuario para la creación de un nuevo usuario, restableciendo el formulario previamente.
     */
    openUserModal() {
        this.showUserModal.set(true);
        this.resetForm();
    }

    /**
     * Cierra el modal de usuario (tanto de creación como de edición).
     */
    closeUserModal() {
        this.showUserModal.set(false);
    }

    /**
     * Restablece el formulario de usuario y limpia los estados relacionados a la edición y los mensajes del modal.
     */
    resetForm() {
        this.newUser = {
            name: '',
            username: '',
            password: '',
            role: 'employee',
            phone: ''
        };
        this.modalError.set('');
        this.modalSuccess.set('');
        this.isEditing.set(false);
        this.originalEditingUsername.set('');
        this.originalEditingId.set(undefined);
    }

    /**
     * Prepara el modal y el formulario para editar un usuario existente.
     * @param {User} user - El usuario que se desea editar.
     */
    editUser(user: User) {
        this.isEditing.set(true);
        this.originalEditingUsername.set(user.username);
        this.originalEditingId.set(user.id);
        this.newUser = {
            name: user.name || '',
            username: user.username || '',
            password: '',
            role: user.role || 'employee',
            phone: user.phone || ''
        };
        this.showUserModal.set(true);
        this.modalError.set('');
        this.modalSuccess.set('');
    }

    /**
     * Guarda el usuario. Dependiendo del estado (`isEditing`), actualiza un usuario existente o crea uno nuevo.
     * Gestiona las validaciones necesarias y establece los mensajes de error o éxito correspondientes.
     * @returns {Promise<void>} Promesa que se resuelve tras la operación de guardado.
     * @throws Puede capturar y mostrar un error en la interfaz si falla la creación o actualización en el servicio.
     */
    async saveUser() {
        if (!this.newUser.username) {
            this.modalError.set('El usuario es obligatorio');
            return;
        }
        // Al crear, la contrasena es obligatoria; al editar, es opcional (si se deja vacia, no se cambia)
        if (!this.isEditing() && !this.newUser.password) {
            this.modalError.set('La contrasena es obligatoria al crear un usuario');
            return;
        }

        if (this.isEditing()) {
            try {
                const success = await this.authService.updateUser(this.originalEditingId(), {
                    name: this.newUser.name,
                    username: this.newUser.username,
                    password: this.newUser.password || undefined,
                    role: this.newUser.role,
                    phone: this.newUser.phone
                } as User);

                if (success) {
                    this.modalSuccess.set('Usuario actualizado exitosamente');
                    this.modalError.set('');
                    await this.loadUsers();
                    setTimeout(() => this.closeUserModal(), 1500);
                }
            } catch (error: any) {
                const msg = error?.error?.message || error?.message || 'Error al actualizar el usuario';
                this.modalError.set(msg);
            }
        } else {
            try {
                const success = await this.authService.addUser({
                    name: this.newUser.name,
                    username: this.newUser.username,
                    password: this.newUser.password,
                    role: this.newUser.role,
                    phone: this.newUser.phone
                } as User);

                if (success) {
                    this.modalSuccess.set('Usuario creado exitosamente');
                    this.modalError.set('');
                    await this.loadUsers();
                    setTimeout(() => this.closeUserModal(), 1500);
                }
            } catch (error: any) {
                const msg = error?.error?.message || error?.message || 'El nombre de usuario ya existe';
                this.modalError.set(msg);
            }
        }
    }

    // Muestra el modal de confirmacion de eliminacion
    /**
     * Muestra el modal de confirmación para eliminar a un usuario especificado.
     * @param {User} user - El usuario a eliminar.
     */
    confirmDeleteUser(user: User) {
        this.userToDelete.set(user);
        this.showDeleteModal.set(true);
    }

    /**
     * Cancela el proceso de eliminación y cierra el modal de confirmación.
     */
    cancelDeleteUser() {
        this.userToDelete.set(null);
        this.showDeleteModal.set(false);
    }

    /**
     * Ejecuta la eliminación del usuario previamente seleccionado en el modal de confirmación.
     * Si es exitoso, recarga la lista de usuarios.
     * @returns {Promise<void>} Promesa que se resuelve tras procesar la eliminación.
     * @throws Muestra una alerta con el mensaje de error si falla la eliminación desde el servicio.
     */
    async executeDeleteUser() {
        const user = this.userToDelete();
        this.showDeleteModal.set(false);
        this.userToDelete.set(null);
        if (!user) return;
        try {
            const deleted = await this.authService.deleteUser(user.id);
            if (deleted) {
                await this.loadUsers();
            }
        } catch (error: any) {
            alert('No se pudo eliminar: ' + (error?.error?.message || 'Error desconocido'));
        }
    }

    /**
     * Alterna la visibilidad de la contraseña en la interfaz para un usuario específico.
     * @param {string} username - El nombre de usuario cuya contraseña se debe mostrar u ocultar.
     */
    togglePasswordVisibility(username: string) {
        if (this.visiblePasswords.has(username)) {
            this.visiblePasswords.delete(username);
        } else {
            this.visiblePasswords.add(username);
        }
    }
}
