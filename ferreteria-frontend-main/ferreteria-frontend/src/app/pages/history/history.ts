import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SaleService, Sale } from '../../services/sale.service';

/**
 * Componente que representa la vista del historial de ventas.
 * Permite visualizar las ventas registradas, expandir sus detalles,
 * limpiar el historial y generar reportes individuales y globales 
 * tanto en formato PDF como Excel.
 */
@Component({
    selector: 'app-history',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './history.html',
    styleUrl: './history.css'
})
export class History {
    /**
     * Servicio inyectado para el manejo de ventas.
     * Proporciona métodos para obtener, limpiar y generar reportes de ventas.
     */
    saleService = inject(SaleService);

    /**
     * Obtiene la lista actual de ventas desde el servicio.
     * 
     * @returns {Sale[]} Arreglo con todas las ventas registradas.
     */
    get sales() {
        return this.saleService.getSales();
    }

    /**
     * Identificador de la venta cuyos detalles se encuentran expandidos actualmente.
     * Si es `null`, no hay ninguna venta expandida.
     * @type {string | null}
     */
    expandedSaleId: string | null = null;

    /**
     * Alterna la visibilidad de los detalles de una venta específica en la interfaz.
     * Si la venta ya está expandida, la contrae; de lo contrario, la expande.
     * 
     * @param {string} saleId - El identificador único de la venta.
     */
    toggleDetails(saleId: string) {
        if (this.expandedSaleId === saleId) {
            this.expandedSaleId = null;
        } else {
            this.expandedSaleId = saleId;
        }
    }

    /**
     * Indica si el modal de confirmación para limpiar el historial está visible.
     * @type {boolean}
     */
    showClearModal = false;

    /**
     * Inicia el proceso para limpiar el historial de ventas.
     * Muestra el modal de confirmación en la interfaz si existen ventas registradas.
     */
    clearHistory() {
        if (this.sales.length === 0) return;
        this.showClearModal = true;
    }

    /**
     * Cancela la acción de limpiar el historial de ventas, ocultando el modal.
     */
    cancelClear() {
        this.showClearModal = false;
    }

    /**
     * Confirma y ejecuta la limpieza total del historial de ventas a través del servicio,
     * y posteriormente oculta el modal de confirmación.
     */
    confirmClear() {
        this.saleService.clearSales();
        this.showClearModal = false;
    }

    /**
     * Genera y descarga un reporte en formato PDF para una venta individual.
     * Evita la propagación del evento para no desencadenar la acción de expandir/contraer del acordeón.
     * 
     * @param {Sale} sale - El objeto de la venta del cual se generará el reporte.
     * @param {Event} event - El evento del DOM disparado al hacer clic.
     */
    descargarReporte(sale: Sale, event: Event) {
        event.stopPropagation(); // Prevent toggling the accordion
        this.saleService.generarReporteVenta(sale);
    }

    /**
     * Genera y descarga un reporte en formato Excel para una venta individual.
     * Evita la propagación del evento para no desencadenar la acción de expandir/contraer del acordeón.
     * 
     * @param {Sale} sale - El objeto de la venta del cual se generará el reporte en Excel.
     * @param {Event} event - El evento del DOM disparado al hacer clic.
     */
    descargarReporteExcel(sale: Sale, event: Event) {
        event.stopPropagation(); // Prevent toggling the accordion
        this.saleService.generarReporteVentaExcel(sale);
    }

    /**
     * Determina el tipo de reporte global a generar ('global', 'dia', 'semana', o 'mes').
     * @type {'global' | 'dia' | 'semana' | 'mes'}
     */
    tipoReporteGlobal: 'global' | 'dia' | 'semana' | 'mes' = 'global';

    /**
     * Día seleccionado para la generación del reporte por día (en formato YYYY-MM-DD).
     * @type {string}
     */
    selectedDay = '';

    /**
     * Semana seleccionada para la generación del reporte por semana (basado en el lunes de la semana, en formato YYYY-MM-DD).
     * @type {string}
     */
    selectedWeek = '';

    /**
     * Mes seleccionado para la generación del reporte por mes (en formato YYYY-MM).
     * @type {string}
     */
    selectedMonth = '';

    /**
     * Obtiene una lista de los días únicos en los que se han realizado ventas.
     * Útil para poblar los selectores de fecha en la interfaz de usuario.
     * 
     * @returns {string[]} Arreglo de fechas en formato 'YYYY-MM-DD', ordenadas de forma descendente (más recientes primero).
     */
    get availableDays() {
        const set = new Set<string>();
        this.sales.forEach(s => {
            const d = new Date(s.date);
            const str = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
            set.add(str);
        });
        return Array.from(set).sort().reverse();
    }

    /**
     * Obtiene una lista de las semanas únicas disponibles en el historial de ventas.
     * Cada semana se representa utilizando la fecha correspondiente a su día lunes.
     * 
     * @returns {string[]} Arreglo de fechas de inicio de semana en formato 'YYYY-MM-DD', ordenadas de forma descendente.
     */
    get availableWeeks() {
        const set = new Set<string>();
        this.sales.forEach(s => {
            const d = new Date(s.date);
            const day = d.getDay();
            const diff = d.getDate() - day + (day === 0 ? -6 : 1);
            const monday = new Date(d.getFullYear(), d.getMonth(), diff);
            const str = monday.getFullYear() + '-' + String(monday.getMonth() + 1).padStart(2, '0') + '-' + String(monday.getDate()).padStart(2, '0');
            set.add(str);
        });
        return Array.from(set).sort().reverse();
    }

    /**
     * Obtiene una lista de los meses únicos disponibles en las ventas registradas.
     * 
     * @returns {string[]} Arreglo de meses en formato 'YYYY-MM', ordenados de forma descendente.
     */
    get availableMonths() {
        const set = new Set<string>();
        this.sales.forEach(s => {
            const d = new Date(s.date);
            const str = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
            set.add(str);
        });
        return Array.from(set).sort().reverse();
    }

    /**
     * Genera y descarga el reporte global de ventas en formato PDF.
     * Utiliza los filtros seleccionados actuales para emitir el reporte.
     */
    descargarReporteGlobal() {
        let param = undefined;
        if (this.tipoReporteGlobal === 'dia') param = this.selectedDay || this.availableDays[0];
        if (this.tipoReporteGlobal === 'semana') param = this.selectedWeek || this.availableWeeks[0];
        if (this.tipoReporteGlobal === 'mes') param = this.selectedMonth || this.availableMonths[0];

        this.saleService.generarReporteGlobal(this.tipoReporteGlobal, param);
    }

    /**
     * Genera y descarga el reporte global de ventas en formato Excel.
     * Utiliza los filtros seleccionados actuales para emitir el reporte en hoja de cálculo.
     */
    descargarReporteGlobalExcel() {
        let param = undefined;
        if (this.tipoReporteGlobal === 'dia') param = this.selectedDay || this.availableDays[0];
        if (this.tipoReporteGlobal === 'semana') param = this.selectedWeek || this.availableWeeks[0];
        if (this.tipoReporteGlobal === 'mes') param = this.selectedMonth || this.availableMonths[0];

        this.saleService.generarReporteGlobalExcel(this.tipoReporteGlobal, param);
    }
}
