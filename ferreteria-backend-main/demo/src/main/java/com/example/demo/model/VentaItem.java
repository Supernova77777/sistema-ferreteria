package com.example.demo.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

/**
 * Entidad que representa un artículo o detalle específico dentro de una venta.
 * Se utiliza para mapear la tabla "venta_item" en la base de datos y
 * gestionar la relación entre una venta (cabecera), el producto vendido y la cantidad adquirida.
 */
@Entity
@Table(name = "venta_item")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class VentaItem {

    /**
     * Identificador único del ítem de la venta.
     * Generado automáticamente por la base de datos mediante la estrategia de identidad.
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Referencia a la venta (cabecera) a la que pertenece este ítem.
     * La relación es de muchos a uno. La carga es perezosa (LAZY).
     * Se ignora en la serialización JSON (@JsonIgnore) para evitar problemas de recursividad infinita.
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "venta_id", nullable = false)
    @JsonIgnore
    private Venta venta;

    /**
     * Producto que se está vendiendo en esta línea o ítem.
     * La relación es de muchos a uno, con carga temprana (EAGER) para acceder 
     * a los detalles del producto de manera inmediata.
     */
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "producto_id", nullable = false)
    private Producto product;

    /**
     * Cantidad de unidades del producto adquiridas en este ítem de la venta.
     */
    @Column(nullable = false)
    private Integer quantity;
}
