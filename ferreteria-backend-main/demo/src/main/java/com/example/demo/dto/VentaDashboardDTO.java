package com.example.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * Data Transfer Object (DTO) que representa la información de ventas
 * para ser mostrada en un panel de control (dashboard).
 * Agrupa el total de ventas realizadas en un día o periodo específico.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class VentaDashboardDTO {

    /**
     * El día o fecha correspondiente a las ventas registradas.
     * Generalmente representado como una cadena de texto (ej. "2023-10-25" o "Lunes").
     */
    private String dia;

    /**
     * El monto total monetario de las ventas acumuladas durante dicho día.
     */
    private BigDecimal total;
}
