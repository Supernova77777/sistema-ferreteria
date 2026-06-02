import { Injectable, signal } from '@angular/core';

/**
 * Servicio para la gestión de iconos (emojis) asociados a las marcas de productos.
 *
 * Permite asignar, recuperar y actualizar iconos representativos para cada marca,
 * almacenándolos de forma persistente en el `localStorage` del navegador.
 * Provee un conjunto de iconos predeterminados si no existe configuración previa.
 */
@Injectable({
    providedIn: 'root'
})
export class MarcaIconService {
    /**
     * Señal reactiva que contiene el mapa de iconos por marca.
     * La clave es el nombre de la marca y el valor es el emoji o cadena asociada.
     * @type {import('@angular/core').WritableSignal<{ [marca: string]: string }>}
     */
    icons = signal<{ [marca: string]: string }>({});

    /** Clave utilizada para almacenar y recuperar los iconos en `localStorage`. */
    private storageKey = 'ferreteria_category_icons';

    /**
     * Constructor del servicio. Inicializa los iconos cargándolos desde el almacenamiento local.
     */
    constructor() {
        this.loadIcons();
    }

    /**
     * Carga los iconos desde `localStorage`. Si no existen datos previos,
     * inicializa con un conjunto de iconos predeterminados y los guarda en el almacenamiento.
     * @private
     */
    private loadIcons() {
        const stored = localStorage.getItem(this.storageKey);
        if (stored) {
            this.icons.set(JSON.parse(stored));
        } else {
            // Default icons
            const defaultIcons: { [marca: string]: string } = {
                'Herramientas Manuales': '🔨',
                'Herramientas Eléctricas': '🔌',
                'Plomería': '🚰',
                'Electricidad': '⚡',
                'Pinturas': '🎨',
                'Construcción': '🧱',
                'Consumibles': '📦',
            };
            this.icons.set(defaultIcons);
            this.saveToStorage();
        }
    }

    /**
     * Persiste el estado actual de los iconos en `localStorage`.
     * @private
     */
    private saveToStorage() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.icons()));
    }

    /**
     * Actualiza el icono asociado a una marca específica y persiste el cambio.
     * @param {string} marca - El nombre de la marca cuyo icono se desea actualizar.
     * @param {string} newIcon - El nuevo emoji o cadena que representará a la marca.
     */
    updateIcon(marca: string, newIcon: string) {
        this.icons.update(icons => ({ ...icons, [marca]: newIcon }));
        this.saveToStorage();
    }

    /**
     * Obtiene el icono asociado a una marca. Si la marca no tiene icono asignado,
     * retorna el emoji de caja (📦) como valor por defecto.
     * @param {string} marca - El nombre de la marca a consultar.
     * @returns {string} El emoji o cadena representativa de la marca.
     */
    getIcon(marca: string): string {
        return this.icons()[marca] || '📦';
    }
}
