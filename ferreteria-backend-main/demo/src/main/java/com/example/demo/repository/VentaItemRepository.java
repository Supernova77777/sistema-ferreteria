package com.example.demo.repository;

import com.example.demo.model.VentaItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repositorio para la entidad VentaItem.
 * Proporciona métodos de acceso a datos y operaciones CRUD (Crear, Leer, Actualizar, Eliminar)
 * relacionados con los ítems (detalles) de las ventas.
 */
@Repository
public interface VentaItemRepository extends JpaRepository<VentaItem, Long> {
    
    /**
     * Busca y recupera una lista de ítems de venta que contengan un producto específico.
     *
     * @param productId El identificador único del producto a buscar.
     * @return Una lista de objetos {@link VentaItem} asociados al producto indicado.
     */
    List<VentaItem> findByProductId(Long productId);

    /**
     * Encuentra el producto que se vende con mayor frecuencia en conjunto (venta cruzada o cross-selling)
     * con el producto especificado. 
     * 
     * Busca en las ventas que incluyen al producto proporcionado e identifica qué otro
     * producto ha sido comprado la mayor cantidad de veces dentro de esas mismas ventas.
     *
     * @param productId El identificador único del producto principal para analizar la venta cruzada.
     * @return El objeto {@link com.example.demo.model.Producto} que más se ha vendido junto con el producto indicado.
     */
    @org.springframework.data.jpa.repository.Query(value = "SELECT v2.product FROM VentaItem v1 JOIN VentaItem v2 ON v1.venta = v2.venta WHERE v1.product.id = :productId AND v2.product.id != :productId GROUP BY v2.product ORDER BY COUNT(v2.product) DESC LIMIT 1")
    com.example.demo.model.Producto findMostFrequentCrossSellingProduct(@org.springframework.data.repository.query.Param("productId") Long productId);
}
