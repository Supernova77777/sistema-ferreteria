package com.example.demo.avanzado;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Controlador REST que gestiona las peticiones relacionadas con Inteligencia Artificial.
 * Proporciona endpoints para realizar predicciones avanzadas, como la estimación
 * del agotamiento de stock utilizando algoritmos de regresión lineal.
 */
@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class AIController {

    /**
     * Servicio de regresión lineal que encapsula la lógica de predicción.
     * Es inyectado automáticamente gracias a la anotación {@code @RequiredArgsConstructor}.
     */
    private final LinearRegressionAI linearRegressionAI;

    /**
     * Endpoint para predecir cuándo se agotará el stock de un producto específico.
     *
     * @param productoId Identificador único del producto cuyo stock se desea predecir.
     * @return Una respuesta HTTP que contiene un mapa con el mensaje de predicción en caso de éxito,
     *         o un mensaje de error en caso de fallo (Bad Request).
     */
    @GetMapping("/stock-predict/{productoId}")
    public ResponseEntity<?> predictStock(@PathVariable("productoId") Long productoId) {
        try {
            String prediction = linearRegressionAI.predictStockExhaustion(productoId);
            return ResponseEntity.ok(Map.of("mensaje", prediction));
        } catch(Exception e) {
            return ResponseEntity.badRequest().body(Map.of("mensaje", e.getMessage()));
        }
    }
}
