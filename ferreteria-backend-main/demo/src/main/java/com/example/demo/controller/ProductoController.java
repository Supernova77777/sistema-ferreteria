package com.example.demo.controller;

import com.example.demo.model.Producto;
import com.example.demo.service.ProductoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Controlador REST que gestiona las operaciones CRUD y de búsqueda para la entidad {@link Producto}.
 * Proporciona los puntos de enlace (endpoints) de la API para interactuar con los datos de los productos.
 */
@RestController
@RequestMapping("/api/productos")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class ProductoController {

    /**
     * Servicio que contiene la lógica de negocio para las operaciones de productos.
     * Inyectado automáticamente a través del constructor generado por Lombok (@RequiredArgsConstructor).
     */
    private final ProductoService productoService;

    /**
     * Obtiene una lista de todos los productos disponibles.
     *
     * @return Una respuesta HTTP 200 (OK) que contiene la lista de todos los productos.
     */
    @GetMapping
    public ResponseEntity<List<Producto>> getAllProductos() {
        return ResponseEntity.ok(productoService.findAll());
    }

    /**
     * Obtiene un producto específico mediante su identificador único.
     *
     * @param id El identificador único del producto que se desea obtener.
     * @return Una respuesta HTTP 200 (OK) con el producto si es encontrado, 
     *         o HTTP 404 (Not Found) si el producto no existe.
     */
    @GetMapping("/{id}")
    public ResponseEntity<Producto> getProductoById(@PathVariable("id") Long id) {
        return productoService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Busca productos cuyos nombres o descripciones coincidan con el término proporcionado.
     *
     * @param termino La cadena de texto utilizada para la búsqueda.
     * @return Una respuesta HTTP 200 (OK) que contiene una lista de productos que coinciden con el término.
     */
    @GetMapping("/buscar")
    public ResponseEntity<List<Producto>> searchProductos(@RequestParam String termino) {
        return ResponseEntity.ok(productoService.searchProductos(termino));
    }

    /**
     * Crea un nuevo producto y lo guarda en la base de datos.
     *
     * @param producto El objeto {@link Producto} a ser creado.
     * @return Una respuesta HTTP 201 (Created) con el producto recién creado si tiene éxito,
     *         o HTTP 400 (Bad Request) con un mensaje de error si ocurre alguna excepción durante la validación o guardado.
     */
    @PostMapping
    public ResponseEntity<?> createProducto(@RequestBody Producto producto) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED).body(productoService.save(producto));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    /**
     * Actualiza la información de un producto existente.
     *
     * @param id       El identificador único del producto a actualizar.
     * @param producto Un objeto {@link Producto} que contiene los nuevos datos a aplicar.
     * @return Una respuesta HTTP 200 (OK) con el producto actualizado si tiene éxito,
     *         o HTTP 400 (Bad Request) con un mensaje de error en caso de que ocurra una excepción.
     */
    @PutMapping("/{id}")
    public ResponseEntity<?> updateProducto(@PathVariable("id") Long id, @RequestBody Producto producto) {
        try {
            return ResponseEntity.ok(productoService.update(id, producto));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    /**
     * Elimina un producto del sistema mediante su identificador único.
     *
     * @param id El identificador único del producto que se desea eliminar.
     * @return Una respuesta HTTP 204 (No Content) indicando que la eliminación fue exitosa.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProducto(@PathVariable("id") Long id) {
        productoService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
