package com.example.demo.controller;

import com.example.demo.dto.VentaDashboardDTO;
import com.example.demo.model.Venta;
import com.example.demo.service.ReporteService;
import com.example.demo.service.VentaService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.List;
import java.util.Map;

/**
 * Controlador REST que gestiona las operaciones relacionadas con las ventas.
 * Proporciona endpoints para obtener, registrar y eliminar ventas, así como para
 * generar reportes en formatos Word y PDF, y obtener datos de ventas para el dashboard.
 */
@RestController
@RequestMapping("/api/ventas")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class VentaController {

    /**
     * Servicio que maneja la lógica de negocio de las ventas.
     */
    private final VentaService ventaService;

    /**
     * Servicio encargado de la generación de reportes (Word, PDF, etc.).
     */
    private final ReporteService reporteService;

    /**
     * Obtiene una lista con todas las ventas registradas en el sistema.
     *
     * @return Una respuesta HTTP con estado 200 (OK) que contiene la lista de todas las ventas.
     */
    @GetMapping
    public ResponseEntity<List<Venta>> getAllVentas() {
        return ResponseEntity.ok(ventaService.getAllVentas());
    }

    /**
     * Registra una nueva venta en el sistema.
     *
     * @param venta El objeto {@link Venta} que contiene los datos de la venta a registrar.
     * @return Una respuesta HTTP con estado 201 (Created) y la venta registrada en caso de éxito,
     *         o un estado 400 (Bad Request) con un mensaje de error si la validación o lógica falla.
     */
    @PostMapping
    public ResponseEntity<?> registrarVenta(@RequestBody Venta venta) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED).body(ventaService.registrarVenta(venta));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    /**
     * Obtiene los datos de ventas agrupadas por día, información ideal para ser visualizada en un dashboard.
     *
     * @return Una respuesta HTTP con estado 200 (OK) que contiene una lista de objetos {@link VentaDashboardDTO}.
     */
    @GetMapping("/dashboard")
    public ResponseEntity<List<VentaDashboardDTO>> getDashboardVentas() {
        return ResponseEntity.ok(ventaService.getVentasAgrupadasPorDia());
    }

    /**
     * Genera y descarga un reporte detallado de una venta en formato Word (.docx).
     *
     * @param id El identificador único de la venta que se desea exportar.
     * @return Una respuesta HTTP con el archivo Word en su cuerpo como arreglo de bytes y encabezados de descarga.
     *         Si ocurre un error durante la generación o búsqueda, retorna un estado 500 (Internal Server Error).
     */
    @GetMapping("/{id}/reporte/word")
    public ResponseEntity<byte[]> descargarReporteWord(@PathVariable("id") String id) {
        try {
            Venta venta = ventaService.getVentaById(id);
            byte[] file = reporteService.generarReporteWord(venta);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType
                    .parseMediaType("application/vnd.openxmlformats-officedocument.wordprocessingml.document"));
            headers.setContentDispositionFormData("attachment", "Reporte_Venta_" + id + ".docx");

            return ResponseEntity.ok()
                    .headers(headers)
                    .body(file);
        } catch (IOException | RuntimeException e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Genera y descarga una factura o reporte de venta en formato PDF.
     *
     * @param id El identificador único de la venta que se desea exportar.
     * @return Una respuesta HTTP con el archivo PDF en su cuerpo como arreglo de bytes y encabezados de descarga.
     *         Si ocurre un error durante la generación o búsqueda, retorna un estado 500 (Internal Server Error).
     */
    @GetMapping("/{id}/reporte/pdf")
    public ResponseEntity<byte[]> descargarReportePdf(@PathVariable("id") String id) {
        try {
            Venta venta = ventaService.getVentaById(id);
            byte[] file = reporteService.generarReportePdf(venta);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData("attachment", "Factura_Venta_" + id + ".pdf");

            return ResponseEntity.ok()
                    .headers(headers)
                    .body(file);
        } catch (RuntimeException e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Elimina todas las ventas registradas en el sistema.
     * Utilizado habitualmente para limpieza o reinicio de los datos.
     *
     * @return Una respuesta HTTP con estado 200 (OK) tras ejecutar la eliminación.
     */
    @DeleteMapping("/clear")
    public ResponseEntity<?> clearVentas() {
        ventaService.clearVentas();
        return ResponseEntity.ok().build();
    }
}
