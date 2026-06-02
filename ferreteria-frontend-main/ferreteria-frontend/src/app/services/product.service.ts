import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { API_BASE } from '../../config/api.base';
import PizZip from 'pizzip';
import Docxtemplater from 'docxtemplater';
import { saveAs } from 'file-saver';
import * as XLSX from 'xlsx';

/**
 * Interfaz que define la estructura de un producto en el sistema.
 */
export interface Product {
    /** Identificador único del producto (manejado como string en la UI). */
    id: string;
    /** Código interno o SKU del producto. */
    codigo: string;
    /** Nombre descriptivo del producto. */
    name: string;
    /** Marca o línea a la que pertenece el producto. */
    marca: string;
    /** Cantidad disponible en inventario. */
    stock: number;
    /** Precio unitario del producto. */
    price: number;
    /** Fecha de compra o ingreso del producto al inventario. */
    fechaCompra: string;
    /** Unidad de entrada del producto (ej. piezas, metros, etc.). Opcional. */
    unidadEntrada?: string;
}

/**
 * Servicio para la gestión de productos del inventario de la ferretería.
 *
 * Proporciona operaciones CRUD contra la API del backend, búsqueda de productos,
 * y generación de reportes de inventario en formatos Word (.docx) y Excel (.xlsx)
 * utilizando plantillas predefinidas.
 */
@Injectable({
    providedIn: 'root'
})
export class ProductService {
    /** Señal reactiva que mantiene la lista actual de productos cargados. */
    products = signal<Product[]>([]);

    /** URL base de la API de productos en el backend. */
    private apiUrl = `${API_BASE}/productos`;

    /**
     * Constructor del servicio. Inyecta el cliente HTTP y carga los productos al inicializarse.
     * @param {HttpClient} http - Cliente HTTP de Angular para las peticiones al backend.
     */
    constructor(private http: HttpClient) {
        this.loadProducts();
    }

    /**
     * Carga todos los productos desde el backend y actualiza la señal `products`.
     * Convierte los IDs numéricos del backend a cadenas de texto para la UI.
     * @returns {Promise<void>} Promesa que se resuelve al terminar la carga.
     */
    async loadProducts() {
        try {
            const data = await firstValueFrom(this.http.get<Product[]>(this.apiUrl));
            // Asegurar que el id es string para la UI si el backend devuelve un Long
            const formatted = data.map(p => ({ ...p, id: String(p.id) }));
            this.products.set(formatted);
        } catch (error) {
            console.error('Error cargando productos', error);
        }
    }

    /**
     * Busca productos por un término de búsqueda. Si el término está vacío, recarga todos los productos.
     * @param {string} termino - Término de búsqueda (nombre, código o marca del producto).
     * @returns {Promise<void>} Promesa que se resuelve al finalizar la búsqueda.
     */
    async searchProducts(termino: string) {
        if (!termino || termino.trim() === '') {
            await this.loadProducts();
            return;
        }
        try {
            const data = await firstValueFrom(this.http.get<Product[]>(`${this.apiUrl}/buscar?termino=${termino}`));
            const formatted = data.map(p => ({ ...p, id: String(p.id) }));
            this.products.set(formatted);
        } catch (error) {
            console.error('Error buscando productos', error);
        }
    }

    /**
     * Agrega un nuevo producto al inventario mediante una petición POST al backend.
     * Actualiza la señal local de productos con el nuevo registro.
     * @param {Omit<Product, 'id'>} product - Datos del producto a crear (sin ID, ya que lo asigna el backend).
     * @returns {Promise<void>} Promesa que se resuelve al finalizar la operación.
     */
    async addProduct(product: Omit<Product, 'id'>) {
        try {
            const newProduct = await firstValueFrom(this.http.post<Product>(this.apiUrl, product));
            const formatted = { ...newProduct, id: String(newProduct.id) };
            this.products.update(products => [...products, formatted]);
        } catch (error: any) {
            console.error('Error agregando producto', error);
            if (error.error && error.error.message) {
                alert('Error: ' + error.error.message);
            }
        }
    }

    /**
     * Actualiza un producto existente en el backend.
     * @param {Product} updatedProduct - Objeto con los datos actualizados del producto.
     * @param {string} [originalId] - ID original del producto (útil si el ID cambió durante la edición).
     * @returns {Promise<boolean>} Promesa que resuelve con `true` si la actualización fue exitosa, `false` si falló.
     */
    async updateProduct(updatedProduct: Product, originalId?: string) {
        const targetId = originalId || updatedProduct.id;
        try {
            const result = await firstValueFrom(this.http.put<Product>(`${this.apiUrl}/${targetId}`, updatedProduct));
            const formatted = { ...result, id: String(result.id) };
            
            this.products.update(products =>
                products.map(p => p.id === targetId ? formatted : p)
            );
            return true;
        } catch (error: any) {
            console.error('Error actualizando producto', error);
            if (error.error && error.error.message) {
                alert('Error: ' + error.error.message);
            }
            return false;
        }
    }

    /**
     * Elimina un producto del inventario por su identificador.
     * @param {string} id - Identificador del producto a eliminar.
     * @returns {Promise<boolean>} Promesa que resuelve con `true` si el producto fue eliminado exitosamente.
     * @throws {Error} Lanza un error si el producto tiene historial de ventas y no puede ser eliminado.
     */
    async deleteProduct(id: string) {
        try {
            await firstValueFrom(this.http.delete(`${this.apiUrl}/${id}`));
            this.products.update(products => products.filter(p => p.id !== id));
            return true;
        } catch (error: any) {
            console.error('Error eliminando producto', error);
            throw new Error(error?.error?.message || 'No se puede eliminar un producto que cuenta con historial de ventas o transacciones previas.');
        }
    }

    /**
     * Genera y descarga un reporte de inventario en formato Word (.docx).
     * Utiliza una plantilla ubicada en `/reportes/inventario.docx` y la rellena
     * con los datos de los productos actuales del inventario.
     * @param {string} [marcaFiltrada] - Marca para filtrar el reporte. Si se omite, incluye todos los productos.
     * @returns {Promise<void>} Promesa que se resuelve al generar y descargar el archivo.
     */
    async generarReporteInventario(marcaFiltrada?: string) {
        try {
            let inventarioActual = this.products();

            if (marcaFiltrada) {
                inventarioActual = inventarioActual.filter(p => p.marca === marcaFiltrada);
            }

            if (inventarioActual.length === 0) {
                alert(`El inventario ${marcaFiltrada ? 'de la marca ' + marcaFiltrada : ''} está vacío. No hay nada que exportar.`);
                return;
            }

            // Fetch template
            const url = '/reportes/' + encodeURIComponent('inventario.docx');
            console.log(`Fetching inventory template from:`, url);

            const templateBuffer = await firstValueFrom(
                this.http.get(url, { responseType: 'arraybuffer' })
            );

            if (!templateBuffer) throw new Error('El archivo de la plantilla está vacío o no se encontró.');

            const zip = new PizZip(templateBuffer);
            // Notice: We don't override delimiters here because the user specifically requested single braces: {#productos}
            const doc = new Docxtemplater(zip, {
                paragraphLoop: true,
                linebreaks: true
            });

            // Re-map format if necessary (e.g. price)
            const productosParaReporte = inventarioActual.map(p => ({
                id: p.id,
                codigo: p.codigo || '',
                nombre: p.name,
                marca: p.marca,
                categoria: p.marca, // Fallback for the old DOCX template
                stock: p.stock,
                precio: p.price.toFixed(2),
                fechaCompra: p.fechaCompra || '',
                unidad_entrada: p.unidadEntrada || ''
            }));

            // Set data
            doc.render({
                productos: productosParaReporte,
                fecha_exportacion: new Date().toLocaleDateString()
            });

            const out = doc.getZip().generate({
                type: 'blob',
                mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            });

            const dateStr = new Date().toISOString().split('T')[0];
            const fileName = marcaFiltrada
                ? `Reporte_Inventario_${marcaFiltrada}_${dateStr}.docx`
                : `Reporte_Inventario_Global_${dateStr}.docx`;

            saveAs(out, fileName);
        } catch (error: any) {
            console.error('Error al generar el reporte de inventario:', error);

            let errorMessage = 'Hubo un error al generar el reporte de inventario.';

            if (error.properties && error.properties.errors instanceof Array) {
                const errorDetails = error.properties.errors.map((e: any) => {
                    return e.properties?.explanation || e.message || 'Error desconocido';
                }).join('\n');
                errorMessage += '\n\nErrores de formato en la plantilla Word:\n' + errorDetails;
            } else if (error.status === 404) {
                errorMessage = 'No se encontró la plantilla en /reportes/inventario.docx. Asegúrate de que existe este archivo.';
            } else if (error.message) {
                errorMessage += '\nDetalle: ' + error.message;
            }

            alert(errorMessage);
        }
    }

    /**
     * Genera y descarga un reporte de inventario en formato Excel (.xlsx).
     * Utiliza una plantilla de Excel ubicada en `/reportes/inventario EXCEL.xlsx`,
     * la rellena con los datos actuales del inventario y aplica estilos uniformes.
     * @param {string} [marcaFiltrada] - Marca para filtrar el reporte. Si se omite, incluye todos los productos.
     * @returns {Promise<void>} Promesa que se resuelve al generar y descargar el archivo.
     */
    async generarReporteExcel(marcaFiltrada?: string) {
        let inventarioActual = this.products();

        if (marcaFiltrada) {
            inventarioActual = inventarioActual.filter(p => p.marca === marcaFiltrada);
        }

        if (inventarioActual.length === 0) {
            alert(`El inventario ${marcaFiltrada ? 'de la marca ' + marcaFiltrada : ''} está vacío. No hay nada que exportar.`);
            return;
        }

        try {
            // Import exceljs dynamically to avoid issues with SSR or bundle size when not used
            const ExcelJS = await import('exceljs');

            const url = '/reportes/' + encodeURIComponent('inventario EXCEL.xlsx');
            console.log(`Fetching Excel template from:`, url);

            const templateBuffer = await firstValueFrom(
                this.http.get(url, { responseType: 'arraybuffer' })
            );

            if (!templateBuffer) throw new Error('El archivo de la plantilla Excel está vacío o no se encontró.');

            const workbook = new ExcelJS.Workbook();
            await workbook.xlsx.load(templateBuffer);

            // Assuming the first sheet is the one we want to write to
            const worksheet = workbook.worksheets[0];

            if (!worksheet) throw new Error('No se encontró ninguna hoja en el archivo Excel.');

            // Start inserting AT row 12
            let currentRow = 12;

            worksheet.getColumn(1).width = 15; // Clave
            worksheet.getColumn(2).width = 30; // Producto
            worksheet.getColumn(4).width = 15; // Marca
            worksheet.getColumn(5).width = 15; // Unidad
            worksheet.getColumn(6).width = 15; // Stock
            worksheet.getColumn(8).width = 15; // Precio
            worksheet.getColumn(9).width = 15; // Fecha Compra
            worksheet.getColumn(10).width = 20;// Existencias Fisicas

            // Capture the style of the template row to duplicate it
            const templateRowStyle = worksheet.getRow(12);
            const baseStyle = Object.assign({}, templateRowStyle.getCell(2).style, { alignment: { vertical: 'middle', horizontal: 'center', wrapText: true } });

            // Ensure headers in row 11 exist and have style
            const headerRow = worksheet.getRow(11);
            headerRow.getCell(1).value = 'Clave';
            headerRow.getCell(2).value = 'Descripción';
            headerRow.getCell(4).value = 'Línea';
            headerRow.getCell(5).value = 'Unidad de Entrada';
            headerRow.getCell(6).value = 'Existencias';
            headerRow.getCell(8).value = 'Precio';
            headerRow.getCell(9).value = 'Fecha Compra';
            headerRow.getCell(10).value = 'Existencias Físicas';
            
            for (let i = 1; i <= 10; ++i) {
                 if (headerRow.getCell(i).value) {
                     headerRow.getCell(i).style = baseStyle;
                 }
            }

            // Merges headers
            try {
                if (!worksheet.getCell('B11').isMerged) worksheet.mergeCells('B11:C11');
                if (!worksheet.getCell('F11').isMerged) worksheet.mergeCells('F11:G11');
            } catch (e) {}

            for (const p of inventarioActual) {
                const rowValues: any = [];
                rowValues[1] = p.codigo || '';       // A: Clave
                rowValues[2] = p.name;               // B: Descripción (merged with C)
                rowValues[4] = p.marca;              // D: Línea
                rowValues[5] = p.unidadEntrada || '';// E: Unidad de Entrada
                rowValues[6] = p.stock;              // F: Existencias (merged with G)
                rowValues[8] = Number(p.price.toFixed(2)); // H: Precio
                rowValues[9] = p.fechaCompra || '';  // I: Fecha Compra
                rowValues[10] = '';                  // J: Existencias Físicas

                const row = worksheet.insertRow(currentRow, rowValues);

                // Merges for the data row
                try {
                    const cellB = worksheet.getCell(`B${currentRow}`);
                    if (!cellB.isMerged) worksheet.mergeCells(`B${currentRow}:C${currentRow}`);
                } catch (e) { }

                try {
                    const cellF = worksheet.getCell(`F${currentRow}`);
                    if (!cellF.isMerged) worksheet.mergeCells(`F${currentRow}:G${currentRow}`);
                } catch (e) { }

                // Apply styles to all cells
                for (let i = 1; i <= 10; ++i) {
                     row.getCell(i).style = baseStyle;
                }

                row.commit();
                currentRow++;
            }

            // Since we inserted rows, the original template row got pushed down

            // got pushed down to `currentRow`. We should delete it.
            worksheet.spliceRows(currentRow, 1);

            const excelBuffer = await workbook.xlsx.writeBuffer();
            const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });

            const dateStr = new Date().toISOString().split('T')[0];
            const fileName = marcaFiltrada
                ? `Reporte_Inventario_${marcaFiltrada}_${dateStr}.xlsx`
                : `Reporte_Inventario_Global_${dateStr}.xlsx`;

            saveAs(blob, fileName);

        } catch (error: any) {
            console.error('Error al generar el reporte Excel con plantilla:', error);

            let errorMessage = 'Hubo un error al generar el reporte de Excel.';

            if (error.status === 404) {
                errorMessage = 'No se encontró la plantilla en /reportes/inventario EXCEL.xlsx. Asegúrate de que existe este archivo.';
            } else if (error.message) {
                errorMessage += '\nDetalle: ' + error.message;
            }

            alert(errorMessage);
        }
    }
}
