package com.example.demo.service;

import com.example.demo.model.Usuario;
import com.example.demo.repository.UsuarioRepository;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

/**
 * Servicio encargado de gestionar la lógica de negocio para la entidad {@link Usuario}.
 * Proporciona operaciones para el registro, actualización, eliminación, listado y autenticación de usuarios.
 */
@Service
@RequiredArgsConstructor
public class UsuarioService {

    /**
     * Repositorio para el acceso a los datos de los usuarios en la base de datos.
     */
    private final UsuarioRepository usuarioRepository;

    /**
     * Método de inicialización ejecutado después de la creación del bean.
     * Verifica si no existen usuarios registrados en el sistema y, de ser así,
     * crea un usuario administrador por defecto.
     */
    @PostConstruct
    public void init() {
        if (usuarioRepository.count() == 0) {
            Usuario admin = new Usuario();
            admin.setUsername("admin");
            admin.setPassword("123");
            admin.setRole("admin");
            admin.setName("Administrador del Sistema");
            usuarioRepository.save(admin);
        }
    }

    /**
     * Obtiene una lista de todos los usuarios registrados en el sistema.
     *
     * @return Una lista de objetos {@link Usuario}.
     */
    public List<Usuario> getAllUsuarios() {
        return usuarioRepository.findAll();
    }

    /**
     * Crea y guarda un nuevo usuario en el sistema.
     *
     * @param usuario El objeto {@link Usuario} con la información a registrar.
     * @return El usuario creado y persistido.
     * @throws RuntimeException Si ya existe otro usuario con el mismo nombre de usuario.
     */
    public Usuario createUsuario(Usuario usuario) {
        if (usuarioRepository.findByUsername(usuario.getUsername()).isPresent()) {
            throw new RuntimeException("El nombre de usuario ya existe.");
        }
        return usuarioRepository.save(usuario);
    }

    /**
     * Actualiza la información de un usuario existente.
     *
     * @param id El identificador único del usuario a actualizar.
     * @param usuarioParams El objeto {@link Usuario} que contiene los nuevos datos.
     * @return El usuario modificado y persistido.
     * @throws RuntimeException Si el usuario no se encuentra o si el nuevo nombre de usuario ya está en uso.
     */
    public Usuario updateUsuario(Long id, Usuario usuarioParams) {
        Usuario existing = usuarioRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        if (!existing.getUsername().equals(usuarioParams.getUsername()) &&
                usuarioRepository.findByUsername(usuarioParams.getUsername()).isPresent()) {
            throw new RuntimeException("El nombre de usuario ya está tomado.");
        }

        existing.setUsername(usuarioParams.getUsername());
        if (usuarioParams.getPassword() != null && !usuarioParams.getPassword().isEmpty()) {
            existing.setPassword(usuarioParams.getPassword());
        }
        existing.setRole(usuarioParams.getRole());
        existing.setName(usuarioParams.getName());
        existing.setPhone(usuarioParams.getPhone());

        return usuarioRepository.save(existing);
    }

    /**
     * Elimina un usuario del sistema mediante su identificador.
     *
     * @param id El identificador único del usuario que se desea eliminar.
     */
    public void deleteUsuario(Long id) {
        usuarioRepository.deleteById(id);
    }

    /**
     * Autentica a un usuario verificando sus credenciales (nombre de usuario y contraseña).
     *
     * @param username El nombre de usuario proporcionado para el inicio de sesión.
     * @param password La contraseña proporcionada.
     * @return Un {@link Optional} que contiene el {@link Usuario} si las credenciales son válidas, o vacío en caso contrario.
     */
    public Optional<Usuario> login(String username, String password) {
        return usuarioRepository.findByUsername(username)
                .filter(u -> u.getPassword().equals(password));
    }
}
