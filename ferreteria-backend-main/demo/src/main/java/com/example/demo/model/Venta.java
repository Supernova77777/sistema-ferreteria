package com.example.demo.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Representa la entidad de una Venta en el sistema de la ferretería.
 * <p>
 * Esta clase se mapea a la tabla "venta" en la base de datos y contiene
 * toda la información relevante de una transacción comercial, incluyendo
 * los montos, la información del vendedor y los artículos (ítems) vendidos.
 * </p>
 * <p>
 * Utiliza anotaciones de Lombok para generar automáticamente constructores,
 * métodos getter, setter, equals, hashCode y toString.
 * </p>
 */
@Entity
@Table(name = "venta")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Venta {

    /**
     * Identificador único de la venta.
     * Generalmente sigue un formato de cadena específico, por ejemplo: "VTA-000001".
     */
    @Id
    @Column(unique = true, nullable = false)
    private String id;

    /**
     * Fecha y hora exacta en la que se registró la venta.
     */
    @Column(nullable = false)
    private LocalDateTime date;

    /**
     * Monto subtotal de la venta, calculado antes de aplicar los impuestos.
     */
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal subtotal;

    /**
     * Monto correspondiente a los impuestos aplicados a esta venta.
     */
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal tax;

    /**
     * Monto total final a pagar por la venta (subtotal más impuestos).
     */
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal total;

    /**
     * Nombre completo o identificador del vendedor que procesó la venta.
     */
    @Column(nullable = false)
    private String sellerName;

    /**
     * Rol, puesto o cargo del vendedor en el sistema (ej. Administrador, Vendedor).
     */
    @Column(nullable = false)
    private String sellerRole;

    /**
     * Lista de los artículos o detalles específicos que componen esta venta.
     * <p>
     * Es una relación de uno a muchos mapeada a la entidad VentaItem.
     * Las operaciones en cascada permiten que al guardar o eliminar una venta, 
     * sus ítems asociados sufran la misma acción de forma automática.
     * </p>
     */
    @OneToMany(mappedBy = "venta", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<VentaItem> items = new ArrayList<>();
}
