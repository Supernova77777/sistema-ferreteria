package com.example.demo.avanzado;

import com.example.demo.model.Producto;
import com.example.demo.repository.VentaItemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

/**
 * Servicio encargado de la lógica de venta cruzada (Cross-Selling).
 * Esta clase se utiliza para recomendar productos adicionales a los clientes
 * basándose en la frecuencia con la que los productos se compran juntos en el historial de ventas.
 */
@Service
public class CrossSellingAI {

    /**
     * Repositorio para acceder a los datos de los ítems de venta.
     * Permite realizar consultas sobre el historial de compras para encontrar patrones de venta conjunta.
     */
    @Autowired
    private VentaItemRepository ventaItemRepository;

    /**
     * Recomienda un producto complementario basándose en un producto específico.
     * Utiliza el repositorio para buscar el producto que más frecuentemente
     * ha sido comprado en la misma transacción que el producto proporcionado.
     *
     * @param productoId El identificador único del producto principal para el cual se busca una recomendación.
     * @return El {@link Producto} recomendado que suele comprarse en conjunto con el producto dado, 
     *         o {@code null} si no existen registros suficientes para realizar una recomendación.
     */
    public Producto recomendarProducto(Long productoId) {
        return ventaItemRepository.findMostFrequentCrossSellingProduct(productoId);
    }
}
