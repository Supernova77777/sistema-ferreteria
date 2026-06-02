package com.example.demo.repository;

import com.example.demo.model.Producto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

/**
 * Repositorio para la entidad Producto.
 * Extiende JpaRepository para proporcionar operaciones CRUD estándar y 
 * define consultas personalizadas para la gestión de productos en la base de datos.
 */
public interface ProductoRepository extends JpaRepository<Producto, Long> {

    /**
     * Encuentra el ID más bajo disponible (reutilizando huecos en la secuencia de IDs).
     * Ejecuta una consulta nativa para encontrar el primer ID libre.
     * Si la tabla está vacía o el 1 no existe, esta consulta ayuda a resolver el siguiente ID.
     * 
     * @return El primer ID disponible como {@link Long}.
     */
    @Query(value = "SELECT MIN(t1.id + 1) AS next_id " +
                   "FROM (SELECT 0 AS id UNION ALL SELECT id FROM producto) t1 " +
                   "LEFT JOIN producto t2 ON t1.id + 1 = t2.id " +
                   "WHERE t2.id IS NULL", nativeQuery = true)
    Long findFirstAvailableId();

    /**
     * Verifica si existe un producto con el código especificado.
     * 
     * @param codigo El código del producto a verificar.
     * @return true si existe un producto con el código dado, false en caso contrario.
     */
    boolean existsByCodigo(String codigo);

    /**
     * Busca un producto por su código exacto.
     * 
     * @param codigo El código del producto a buscar.
     * @return Un {@link Optional} que contiene el Producto si se encuentra, o vacío si no existe.
     */
    Optional<Producto> findByCodigo(String codigo);

    /**
     * Busca productos cuyo nombre o código contengan las cadenas especificadas, 
     * ignorando diferencias entre mayúsculas y minúsculas. 
     * Utilizado para el buscador optimizado en el servidor.
     * 
     * @param name La cadena de texto a buscar dentro del nombre del producto.
     * @param codigo La cadena de texto a buscar dentro del código del producto.
     * @return Una lista de productos que coinciden con los criterios de búsqueda.
     */
    List<Producto> findByNameContainingIgnoreCaseOrCodigoContainingIgnoreCase(String name, String codigo);
}
