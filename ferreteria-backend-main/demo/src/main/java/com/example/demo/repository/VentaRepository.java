package com.example.demo.repository;

import com.example.demo.model.Venta;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

/**
 * Repositorio para gestionar las operaciones de persistencia y acceso a datos de la entidad {@link Venta}.
 * Extiende {@link JpaRepository} para heredar los métodos estándar de CRUD, paginación y ordenamiento.
 */
public interface VentaRepository extends JpaRepository<Venta, String> {

    /**
     * Obtiene el total de ventas agrupadas por el nombre del día de la semana.
     * Ejecuta una consulta nativa SQL para sumar el total de las ventas por cada día.
     *
     * @return Una lista de arreglos de objetos, donde cada arreglo representa un registro con:
     *         - Índice 0: El nombre del día (por ejemplo, 'Monday', 'Tuesday').
     *         - Índice 1: La suma total de ventas realizadas en ese día.
     */
    @Query(value = "SELECT DAYNAME(v.date) AS dia, SUM(v.total) AS total " +
                   "FROM venta v " +
                   "GROUP BY DAYNAME(v.date)", nativeQuery = true)
    List<Object[]> findTotalVentasAgrupadasPorDia();
}
