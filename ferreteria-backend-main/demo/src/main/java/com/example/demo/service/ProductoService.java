package com.example.demo.service;

import com.example.demo.model.Producto;
import com.example.demo.repository.ProductoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/**
 * Servicio que gestiona la lógica de negocio para la entidad {@link Producto}.
 * Proporciona métodos para realizar operaciones CRUD y búsquedas específicas.
 */
@Service
@RequiredArgsConstructor
public class ProductoService {

    /**
     * Repositorio para acceder a los datos de los productos en la base de datos.
     */
    private final ProductoRepository productoRepository;

    /**
     * Obtiene una lista con todos los productos registrados.
     *
     * @return Una lista de objetos {@link Producto}.
     */
    public List<Producto> findAll() {
        return productoRepository.findAll();
    }

    /**
     * Busca un producto por su identificador único.
     *
     * @param id El identificador del producto a buscar.
     * @return Un {@link Optional} que contiene el producto si se encuentra, o vacío en caso contrario.
     */
    public Optional<Producto> findById(Long id) {
        return productoRepository.findById(id);
    }

    /**
     * Realiza una búsqueda optimizada de productos que coincidan con un término específico,
     * ya sea en el nombre o en el código del producto, ignorando mayúsculas y minúsculas.
     *
     * @param termino El término de búsqueda (nombre o código parcial).
     * @return Una lista de productos que coinciden con el término de búsqueda. Retorna una lista vacía si el término es nulo o está en blanco.
     */
    // Buscador Optimizado en el servidor
    public List<Producto> searchProductos(String termino) {
        if (termino == null || termino.trim().isEmpty()) {
            return List.of(); // O return findAll(), pero mejor evitar colapsar si esta vacio
        }
        return productoRepository.findByNameContainingIgnoreCaseOrCodigoContainingIgnoreCase(termino, termino);
    }

    /**
     * Guarda un nuevo producto en la base de datos.
     * Genera automáticamente un identificador rellenando los huecos disponibles si es necesario,
     * y establece la fecha de compra actual si no se proporciona ninguna.
     *
     * @param producto El objeto {@link Producto} a guardar.
     * @return El producto guardado con su identificador asignado.
     * @throws RuntimeException Si el código del producto ya existe en la base de datos.
     */
    @Transactional
    public Producto save(Producto producto) {
        if (productoRepository.existsByCodigo(producto.getCodigo())) {
            throw new RuntimeException("El código de producto ya existe.");
        }

        // Logica para rellenar huecos en los IDs
        Long nextId = productoRepository.findFirstAvailableId();
        if (nextId == null) {
            nextId = 1L;
        }
        producto.setId(nextId);

        if (producto.getFechaCompra() == null) {
            producto.setFechaCompra(LocalDate.now());
        }

        return productoRepository.save(producto);
    }

    /**
     * Actualiza los detalles de un producto existente.
     *
     * @param id               El identificador del producto a actualizar.
     * @param productoDetalles El objeto {@link Producto} con los nuevos datos a actualizar.
     * @return El producto actualizado.
     * @throws RuntimeException Si el producto no se encuentra por su ID, o si el nuevo código del producto ya pertenece a otro registro.
     */
    @Transactional
    public Producto update(Long id, Producto productoDetalles) {
        Producto producto = productoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Producto no encontrado id: " + id));

        if (!producto.getCodigo().equals(productoDetalles.getCodigo())
                && productoRepository.existsByCodigo(productoDetalles.getCodigo())) {
            throw new RuntimeException("El nuevo código de producto ya existe.");
        }

        producto.setCodigo(productoDetalles.getCodigo());
        producto.setName(productoDetalles.getName());
        producto.setMarca(productoDetalles.getMarca());
        producto.setStock(productoDetalles.getStock());
        producto.setPrice(productoDetalles.getPrice());
        producto.setFechaCompra(productoDetalles.getFechaCompra());
        producto.setUnidadEntrada(productoDetalles.getUnidadEntrada());

        return productoRepository.save(producto);
    }

    /**
     * Elimina un producto de la base de datos mediante su identificador.
     *
     * @param id El identificador del producto a eliminar.
     */
    @Transactional
    public void delete(Long id) {
        productoRepository.deleteById(id);
    }
}
