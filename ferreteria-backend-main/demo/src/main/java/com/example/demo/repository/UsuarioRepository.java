package com.example.demo.repository;

import com.example.demo.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/**
 * Repositorio para la gestión de persistencia de la entidad {@link Usuario}.
 * Extiende de {@link JpaRepository} para proporcionar operaciones CRUD y
 * de paginación/ordenación estándar de Spring Data JPA.
 */
public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    /**
     * Busca y recupera un usuario basado en su nombre de usuario (username).
     *
     * @param username el nombre de usuario que se desea buscar.
     * @return un {@link Optional} que contiene el usuario si se encuentra, 
     *         o un Optional vacío si no existe ningún usuario con ese nombre.
     */
    Optional<Usuario> findByUsername(String username);
}
