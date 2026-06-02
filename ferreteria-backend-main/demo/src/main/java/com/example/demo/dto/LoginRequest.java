package com.example.demo.dto;

import lombok.Data;

/**
 * Clase DTO (Data Transfer Object) que representa la solicitud de inicio de sesión.
 * Se utiliza para encapsular las credenciales proporcionadas por el usuario
 * al intentar autenticarse en el sistema.
 * 
 * La anotación {@link Data} de Lombok genera automáticamente los métodos getter, 
 * setter, equals, hashCode y toString.
 */
@Data
public class LoginRequest {

    /**
     * Nombre de usuario proporcionado para el inicio de sesión.
     */
    private String username;

    /**
     * Contraseña asociada a la cuenta del usuario.
     */
    private String password;
}
