package com.example.demo.service;

import com.example.demo.dto.VentaDashboardDTO;
import com.example.demo.model.Producto;
import com.example.demo.model.Venta;
import com.example.demo.model.VentaItem;
import com.example.demo.repository.ProductoRepository;
import com.example.demo.repository.VentaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Servicio encargado de gestionar las operaciones de negocio relacionadas con las ventas.
 * Proporciona métodos para registrar nuevas ventas, consultar ventas existentes y
 * obtener información agrupada para paneles de control (dashboards).
 */
@Service
@RequiredArgsConstructor
public class VentaService {

    /**
     * Repositorio para acceder y manipular los datos de las ventas en la base de datos.
     */
    private final VentaRepository ventaRepository;

    /**
     * Repositorio para acceder y manipular los datos de los productos en la base de datos.
     * Utilizado para verificar y actualizar el inventario (stock) durante una venta.
     */
    private final ProductoRepository productoRepository;

    /**
     * Obtiene una lista de todas las ventas registradas en el sistema.
     *
     * @return una lista de objetos {@link Venta}.
     */
    public List<Venta> getAllVentas() {
        return ventaRepository.findAll();
    }

    /**
     * Busca y retorna una venta específica a partir de su identificador.
     *
     * @param id el identificador único de la venta.
     * @return el objeto {@link Venta} correspondiente al identificador proporcionado.
     * @throws RuntimeException si no se encuentra ninguna venta con el identificador dado.
     */
    public Venta getVentaById(String id) {
        return ventaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Venta no encontrada id: " + id));
    }

    /**
     * Registra una nueva venta en el sistema.
     * Asigna automáticamente la fecha actual, genera un identificador único,
     * valida y descuenta el stock de los productos vendidos, y calcula
     * los totales (subtotal y total final) basándose en los productos.
     *
     * @param venta el objeto {@link Venta} que contiene los detalles de la venta y sus ítems.
     * @return la venta guardada en la base de datos con sus datos actualizados.
     * @throws RuntimeException si algún producto de la venta no se encuentra en la base de datos,
     *                          o si el stock de algún producto es insuficiente.
     */
    @Transactional
    public Venta registrarVenta(Venta venta) {
        venta.setDate(LocalDateTime.now());

        // Formato ID Venta (Ej. VTA-000001)
        long randomNum = (long) (Math.random() * 1000000);
        venta.setId(String.format("VTA-%06d", randomNum));

        BigDecimal subtotalCalculado = BigDecimal.ZERO;

        for (VentaItem item : venta.getItems()) {
            Producto productoDB = productoRepository.findById(item.getProduct().getId())
                    .orElseThrow(() -> new RuntimeException("Producto no encontrado id: " + item.getProduct().getId()));

            if (productoDB.getStock() < item.getQuantity()) {
                throw new RuntimeException("Stock insuficiente para: " + productoDB.getName());
            }

            // Descontar stock
            productoDB.setStock(productoDB.getStock() - item.getQuantity());
            productoRepository.save(productoDB);

            item.setVenta(venta);
            item.setProduct(productoDB);

            BigDecimal importe = productoDB.getPrice().multiply(new BigDecimal(item.getQuantity()));
            subtotalCalculado = subtotalCalculado.add(importe);
        }

        // Aquí podrías validar que el subtotal y total coinciden con lo eviado por UI,
        // pero preferible re-calcular en backend por seguridad.
        venta.setSubtotal(subtotalCalculado);

        // Supongamos 0 IVA por simplicidad de ferreteria o usar un cálculo real:
        // Si el cliente manda un tax, aquí podriamos recalcularlo.
        venta.setTotal(venta.getSubtotal().add(venta.getTax()));

        return ventaRepository.save(venta);
    }

    /**
     * Obtiene un resumen de las ventas agrupadas por día.
     * Especialmente útil para alimentar gráficos de dashboards.
     *
     * @return una lista de objetos {@link VentaDashboardDTO} que contienen la fecha (como texto)
     *         y el total acumulado de ventas para ese día.
     */
    public List<VentaDashboardDTO> getVentasAgrupadasPorDia() {
        List<Object[]> resultados = ventaRepository.findTotalVentasAgrupadasPorDia();
        return resultados.stream()
                .map(obj -> new VentaDashboardDTO((String) obj[0], (BigDecimal) obj[1]))
                .collect(Collectors.toList());
    }

    /**
     * Elimina todos los registros de ventas de la base de datos.
     * Este método se ejecuta bajo una transacción.
     */
    @Transactional
    public void clearVentas() {
        ventaRepository.deleteAll();
    }
}
