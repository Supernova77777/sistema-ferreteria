package com.example.demo.controller;

import com.example.demo.avanzado.CrossSellingAI;
import com.example.demo.model.Producto;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Controlador REST que maneja las operaciones relacionadas con Inteligencia Artificial.
 * Proporciona endpoints para obtener recomendaciones de productos utilizando técnicas
 * de venta cruzada (cross-selling).
 */
@RestController("apiAIController")
@RequestMapping("/api/ai")
@CrossOrigin(origins = "*") // Para permitir peticiones del frontend
public class AIController {

    /**
     * Servicio de Inteligencia Artificial encargado de calcular las
     * recomendaciones de venta cruzada.
     */
    @Autowired
    private CrossSellingAI crossSellingAI;

    /**
     * Obtiene una recomendación de producto basada en el ID de un producto proporcionado.
     * Utiliza el servicio de IA para determinar el mejor producto para realizar venta cruzada.
     *
     * @param productoId El identificador único del producto base para la recomendación.
     * @return Una respuesta HTTP 200 (OK) que contiene el {@link Producto} recomendado,
     *         o una respuesta HTTP 404 (Not Found) si no se encuentra una recomendación aplicable.
     */
    @GetMapping("/cross-selling/{productoId}")
    public ResponseEntity<Producto> recomendarProducto(@PathVariable Long productoId) {
        Producto productoRecomendado = crossSellingAI.recomendarProducto(productoId);
        if (productoRecomendado != null) {
            return ResponseEntity.ok(productoRecomendado);
        }
        return ResponseEntity.notFound().build();
    }
}
