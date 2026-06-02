package com.example.demo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Clase principal que inicializa y arranca la aplicación backend de la Ferretería.
 * Utiliza Spring Boot para la autoconfiguración y el despliegue del contexto de la aplicación.
 */
@SpringBootApplication
public class BackendFerreteriaApplication {

	/**
	 * Método principal (entry point) que arranca la aplicación Spring Boot.
	 * 
	 * @param args Argumentos de línea de comandos pasados al iniciar la aplicación.
	 */
	public static void main(String[] args) {
		SpringApplication.run(BackendFerreteriaApplication.class, args);
	}

}
