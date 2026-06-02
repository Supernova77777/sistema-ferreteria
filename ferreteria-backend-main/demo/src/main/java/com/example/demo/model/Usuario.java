package com.example.demo.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Representa la entidad Usuario en el sistema.
 * Esta clase se mapea a la tabla "usuario" en la base de datos y se utiliza
 * para gestionar las credenciales, roles y datos personales de los usuarios
 * (administradores o empleados) de la ferretería.
 */
@Entity
@Table(name = "usuario")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Usuario {
    
    /**
     * Identificador único del usuario.
     * Es autogenerado por la base de datos.
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Nombre de usuario utilizado para la autenticación en el sistema.
     * Debe ser único y no puede tener un valor nulo.
     */
    @Column(unique = true, nullable = false)
    private String username;

    /**
     * Contraseña de acceso del usuario.
     * No puede tener un valor nulo.
     */
    @Column(nullable = false)
    private String password;

    /**
     * Rol asignado al usuario que define sus permisos en el sistema.
     * Valores esperados: "admin", "employee".
     * No puede tener un valor nulo.
     */
    @Column(nullable = false)
    private String role; // "admin", "employee"

    /**
     * Nombre real o de pila del usuario.
     * No puede tener un valor nulo.
     */
    @Column(nullable = false)
    private String name;

    /**
     * Número de teléfono de contacto del usuario.
     */
    private String phone;

    /**
     * Token o identificador de la sesión activa del usuario.
     * Puede almacenar hasta 512 caracteres de longitud.
     */
    @Column(name = "sesion_activa", length = 512)
    private String sesionActiva;
}
