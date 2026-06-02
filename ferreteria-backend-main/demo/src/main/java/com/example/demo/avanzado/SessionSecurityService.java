package com.example.demo.avanzado;

import com.example.demo.model.Usuario;
import com.example.demo.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.UUID;

/**
 * Servicio encargado de gestionar la seguridad de las sesiones de los usuarios.
 * Proporciona métodos para crear y limpiar tokens de sesión, controlando el
 * acceso y estado de la sesión activa de un usuario en el sistema.
 */
@Service
@RequiredArgsConstructor
public class SessionSecurityService {

    /**
     * Repositorio para acceder a los datos de los usuarios.
     * Se inyecta automáticamente mediante el constructor generado por Lombok (@RequiredArgsConstructor).
     */
    private final UsuarioRepository usuarioRepository;

    /**
     * Crea un nuevo token de sesión para el usuario especificado.
     * Actualiza el registro del usuario en la base de datos con el nuevo token,
     * permitiendo el inicio de sesión múltiple o reinicio limpiando sesiones anteriores.
     *
     * @param user el usuario para el cual se creará el token de sesión
     * @return un {@link String} que representa el token de sesión único generado
     */
    public String createSessionToken(Usuario user) {
        // Permitir inicio de sesión múltiple o re-inicio limpiando la sesión anterior

        String token = UUID.randomUUID().toString();
        user.setSesionActiva(token);
        usuarioRepository.save(user);
        return token;
    }

    /**
     * Limpia el token de sesión activa de un usuario dado su identificador.
     * Busca al usuario en la base de datos y, si existe, establece su sesión activa como nula.
     *
     * @param userId el identificador único del usuario cuya sesión se desea limpiar
     */
    public void clearSessionToken(Long userId) {
        usuarioRepository.findById(userId).ifPresent(user -> {
            user.setSesionActiva(null);
            usuarioRepository.save(user);
        });
    }
}
