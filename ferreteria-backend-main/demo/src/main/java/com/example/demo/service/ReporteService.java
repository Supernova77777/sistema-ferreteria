package com.example.demo.service;

import com.deepoove.poi.XWPFTemplate;
import com.example.demo.model.Venta;
import com.example.demo.model.VentaItem;
import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Servicio encargado de la generación de reportes y documentos relacionados con las ventas.
 * Proporciona funcionalidades para exportar los detalles de una venta en diferentes formatos,
 * tales como documentos de Word y PDF.
 */
@Service
public class ReporteService {

    /**
     * Genera un reporte de venta en formato Word (.docx) utilizando una plantilla predefinida.
     * Mapea los datos de la venta y sus productos vendidos hacia las variables de la plantilla.
     *
     * @param venta El objeto de tipo {@link Venta} que contiene los detalles de la transacción y los productos.
     * @return Un arreglo de bytes ({@code byte[]}) que representa el documento Word generado.
     * @throws IOException Si ocurre un error de lectura de la plantilla o al procesar y escribir el documento.
     */
    public byte[] generarReporteWord(Venta venta) throws IOException {
        ClassPathResource resource = new ClassPathResource("reportes/HOJA MEMBRETADA 1.docx");

        // Cargar Template
        try (InputStream is = resource.getInputStream()) {

            // Mapear datos
            Map<String, Object> data = new HashMap<>();
            data.put("id_venta", venta.getId());
            data.put("fecha", venta.getDate().toLocalDate().toString());
            data.put("vendedor", venta.getSellerName());
            data.put("subtotal", venta.getSubtotal().toString());
            data.put("subtota", venta.getSubtotal().toString()); // Error tipografico fallback
            data.put("iva", venta.getTax().toString());
            data.put("total", venta.getTotal().toString());
            // Simplificado sin n-Letras por ahora
            data.put("total_letras", venta.getTotal().toString() + " PESOS");

            List<Map<String, Object>> productosVendidos = new ArrayList<>();
            for (VentaItem item : venta.getItems()) {
                Map<String, Object> prod = new HashMap<>();
                prod.put("cantidad", item.getQuantity());
                prod.put("nombre", item.getProduct().getName());
                prod.put("precio", item.getProduct().getPrice().toString());
                prod.put("importe",
                        item.getProduct().getPrice().multiply(new java.math.BigDecimal(item.getQuantity())).toString());
                productosVendidos.add(prod);
            }
            data.put("productos", productosVendidos);

            // Procesar y generar
            XWPFTemplate template = XWPFTemplate.compile(is).render(data);

            ByteArrayOutputStream out = new ByteArrayOutputStream();
            template.write(out);
            template.close();

            return out.toByteArray();
        }
    }

    /**
     * Genera un reporte de venta (factura) en formato PDF.
     * Construye dinámicamente un documento con los datos de la venta, incluyendo información
     * del vendedor, fecha, y una tabla detallada de los productos adquiridos con sus importes.
     *
     * @param venta El objeto de tipo {@link Venta} con los datos a incluir en el PDF.
     * @return Un arreglo de bytes ({@code byte[]}) que representa el documento PDF generado.
     * @throws RuntimeException Si ocurre un error en la creación o manipulación del documento PDF.
     */
    public byte[] generarReportePdf(Venta venta) {
        Document document = new Document();
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        try {
            PdfWriter.getInstance(document, out);
            document.open();

            // Título
            Font fontTitle = FontFactory.getFont(FontFactory.HELVETICA_BOLD);
            fontTitle.setSize(18);
            Paragraph p = new Paragraph("Factura de Venta - " + venta.getId(), fontTitle);
            p.setAlignment(Paragraph.ALIGN_CENTER);
            document.add(p);

            // Datos Generales
            document.add(new Paragraph(" "));
            document.add(new Paragraph("Fecha: " + venta.getDate().toLocalDate().toString()));
            document.add(new Paragraph("Vendedor: " + venta.getSellerName()));
            document.add(new Paragraph(" "));

            // Tabla
            PdfPTable table = new PdfPTable(4);
            table.setWidthPercentage(100f);
            table.setWidths(new float[] { 1.5f, 3.5f, 2.0f, 2.0f });

            PdfPCell cell = new PdfPCell();
            cell.setPadding(5);

            cell.setPhrase(new Phrase("Cant"));
            table.addCell(cell);
            cell.setPhrase(new Phrase("Producto"));
            table.addCell(cell);
            cell.setPhrase(new Phrase("Precio U."));
            table.addCell(cell);
            cell.setPhrase(new Phrase("Importe"));
            table.addCell(cell);

            for (VentaItem item : venta.getItems()) {
                table.addCell(String.valueOf(item.getQuantity()));
                table.addCell(item.getProduct().getName());
                table.addCell("$" + item.getProduct().getPrice().toString());
                table.addCell("$" + item.getProduct().getPrice().multiply(new java.math.BigDecimal(item.getQuantity()))
                        .toString());
            }
            document.add(table);

            // Totales
            document.add(new Paragraph(" "));
            Paragraph subtotalP = new Paragraph("Subtotal: $" + venta.getSubtotal().toString());
            subtotalP.setAlignment(Paragraph.ALIGN_RIGHT);
            document.add(subtotalP);

            Paragraph taxP = new Paragraph("IVA: $" + venta.getTax().toString());
            taxP.setAlignment(Paragraph.ALIGN_RIGHT);
            document.add(taxP);

            Font fontTotal = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14);
            Paragraph totalP = new Paragraph("TOTAL: $" + venta.getTotal().toString(), fontTotal);
            totalP.setAlignment(Paragraph.ALIGN_RIGHT);
            document.add(totalP);

            document.close();

        } catch (DocumentException ex) {
            throw new RuntimeException("Error al generar PDF: " + ex.getMessage());
        }

        return out.toByteArray();
    }
}
