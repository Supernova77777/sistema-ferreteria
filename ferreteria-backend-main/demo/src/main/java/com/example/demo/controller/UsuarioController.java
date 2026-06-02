package com.example.demo.controller;

import com.example.demo.dto.LoginRequest;
import com.example.demo.model.Usuario;
import com.example.demo.service.UsuarioService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import com.example.demo.avanzado.SessionSecurityService;

/**
 * Controlador REST que gestiona la autenticación y la administración de los usuarios.
 * Proporciona endpoints para iniciar sesión, cerrar sesión y realizar operaciones CRUD sobre los usuarios.
 */
@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class UsuarioController {

    /**
     * Servicio encargado de la lógica de negocio para los usuarios.
     */
    private final UsuarioService usuarioService;

    /**
     * Servicio encargado de gestionar la seguridad de las sesiones, incluyendo la creación
     * y eliminación de tokens de sesión.
     */
    private final SessionSecurityService sessionSecurityService;

    /**
     * Autentica a un usuario y crea un token de sesión si las credenciales son válidas.
     * Al devolver la información al frontend, se omite la contraseña por seguridad.
     *
     * @param request El objeto {@link LoginRequest} que contiene el nombre de usuario y la contraseña.
     * @return {@link ResponseEntity} con la información del usuario en caso de éxito, o un mensaje de error si las credenciales son incorrectas o hay un problema con la sesión.
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        Optional<Usuario> usuario = usuarioService.login(request.getUsername(), request.getPassword());
        if (usuario.isPresent()) {
            Usuario userSafe = usuario.get();
            try {
                sessionSecurityService.createSessionToken(userSafe);
            } catch (RuntimeException e) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("message", e.getMessage()));
            }
            userSafe.setPassword(""); // Frontend no debe tener el password
            return ResponseEntity.ok(userSafe);
        } else {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Credenciales incorrectas"));
        }
    }

    /**
     * Cierra la sesión de un usuario eliminando su token de sesión.
     *
     * @param id El identificador único del usuario que desea cerrar la sesión.
     * @return {@link ResponseEntity} con un mensaje confirmando el cierre de sesión exitoso.
     */
    @PostMapping("/logout/{id}")
    public ResponseEntity<?> logout(@PathVariable("id") Long id) {
        sessionSecurityService.clearSessionToken(id);
        return ResponseEntity.ok(Map.of("message", "Sesión cerrada correctamente"));
    }

    /**
     * Obtiene una lista de todos los usuarios registrados en el sistema.
     *
     * @return {@link ResponseEntity} que contiene una lista de objetos {@link Usuario}.
     */
    @GetMapping("/users")
    public ResponseEntity<List<Usuario>> getAllUsers() {
        return ResponseEntity.ok(usuarioService.getAllUsuarios());
    }

    /**
     * Crea un nuevo usuario en el sistema.
     *
     * @param usuario El objeto {@link Usuario} con los datos a registrar.
     * @return {@link ResponseEntity} con el usuario creado y un estado HTTP 201 (CREATED), o un error de validación (BAD REQUEST) si la creación falla.
     */
    @PostMapping("/users")
    public ResponseEntity<?> createUser(@RequestBody Usuario usuario) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED).body(usuarioService.createUsuario(usuario));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    /**
     * Actualiza la información de un usuario existente en el sistema.
     *
     * @param id      El identificador único del usuario que se va a actualizar.
     * @param usuario El objeto {@link Usuario} con los datos actualizados.
     * @return {@link ResponseEntity} con el usuario actualizado, o un error (BAD REQUEST) si la actualización falla.
     */
    @PutMapping("/users/{id}")
    public ResponseEntity<?> updateUser(@PathVariable("id") Long id, @RequestBody Usuario usuario) {
        try {
            return ResponseEntity.ok(usuarioService.updateUsuario(id, usuario));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    /**
     * Elimina un usuario del sistema dado su identificador único.
     *
     * @param id El identificador único del usuario a eliminar.
     * @return {@link ResponseEntity} vacío con un estado HTTP 204 (NO CONTENT).
     */
    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable("id") Long id) {
        usuarioService.deleteUsuario(id);
        return ResponseEntity.noContent().build();
    }
}
