import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AddProductModalComponent } from '../../components/modals/add-product-modal/add-product-modal.component';
import { AuthService } from '../../services/auth.service';
import { ProductService, Product } from '../../services/product.service';

/**
 * @description Componente principal para la gestión del inventario.
 * Permite visualizar, buscar, filtrar por marca, agregar, editar y eliminar productos.
 * Además, provee funciones para descargar el inventario en formato PDF y Excel.
 * Se integra con los servicios de autenticación y de productos.
 */
@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [CommonModule, FormsModule, AddProductModalComponent],
  templateUrl: './inventory.html',
  styleUrl: './inventory.css',
})
export class Inventory {
  /**
   * Servicio de autenticación inyectado para gestionar la sesión del usuario.
   * @type {AuthService}
   */
  authService = inject(AuthService);

  /**
   * Servicio de productos inyectado para realizar operaciones CRUD del inventario.
   * @type {ProductService}
   */
  productService = inject(ProductService);

  /**
   * Información del usuario actual obtenida del servicio de autenticación.
   */
  currentUser = this.authService.currentUser;

  /**
   * Señal o propiedad que contiene la lista reactiva de productos del inventario.
   */
  products = this.productService.products;

  /**
   * Indica si el modal para agregar/editar productos está visible.
   * @type {boolean}
   */
  showModal = false;

  /**
   * Contiene la información del producto que se está editando actualmente, o null si es una creación de producto.
   * @type {Product | null}
   */
  productToEdit: Product | null = null;

  /**
   * Marca seleccionada actualmente en el filtro. Por defecto es 'todas'.
   * @type {string}
   */
  selectedMarca: string = 'todas';

  /**
   * Texto de búsqueda ingresado por el usuario para filtrar productos.
   * @type {string}
   */
  searchQuery: string = '';

  /**
   * Indica si el modal de confirmación de eliminación está visible.
   * @type {boolean}
   */
  showDeleteModal = false;

  /**
   * Contiene el producto seleccionado para ser eliminado, o null si no hay ninguno.
   * @type {Product | null}
   */
  productToDelete: Product | null = null;

  /**
   * Indica si actualmente se está ejecutando la petición de eliminación en el servidor.
   * Se utiliza para mostrar estados de carga y deshabilitar controles.
   * @type {boolean}
   */
  isDeleting = false;

  /**
   * Mensaje de error a mostrar en caso de que falle la eliminación del producto.
   * @type {string}
   */
  deleteErrorMsg = '';

  /**
   * Obtiene la lista de marcas disponibles extrayéndolas de los productos actuales.
   * Elimina duplicados y devuelve la lista ordenada alfabéticamente.
   * 
   * @returns {string[]} Arreglo de cadenas de texto con los nombres de las marcas disponibles.
   */
  get marcasDisponibles() {
    return [...new Set(this.products().map(p => p.marca))].sort();
  }

  /**
   * Filtra localmente y de forma instantánea la lista de productos de acuerdo al texto de búsqueda
   * (buscando coincidencias en nombre, código, marca e ID) y la marca seleccionada en el filtro.
   * 
   * @returns {Product[]} Arreglo de productos que cumplen con los criterios de búsqueda y filtro.
   */
  get filteredProducts() {
    let result = this.products();
    const query = this.searchQuery.trim().toLowerCase();

    if (query) {
      result = result.filter(p =>
        p.name.toLowerCase().includes(query) ||
        (p.codigo && p.codigo.toLowerCase().includes(query)) ||
        p.marca.toLowerCase().includes(query) ||
        String(p.id).toLowerCase().includes(query)
      );
    }

    if (this.selectedMarca !== 'todas') {
      result = result.filter(p => p.marca === this.selectedMarca);
    }

    return result;
  }

  /**
   * Abre el modal para agregar o editar un producto.
   * 
   * @param {Product} [product] - Producto a editar. Si no se provee, se abrirá el modal en modo de creación.
   */
  openModal(product?: Product) {
    this.productToEdit = product || null;
    this.showModal = true;
  }

  /**
   * Cierra el modal de agregar/editar productos y recarga la lista de productos
   * desde el backend para reflejar cualquier cambio realizado en la interfaz.
   * 
   * @returns {Promise<void>} Promesa que se resuelve al completar la recarga de productos.
   */
  async onCloseModal() {
    this.showModal = false;
    this.productToEdit = null;
    // Recargar productos del backend para reflejar los cambios
    await this.productService.loadProducts();
  }

  /**
   * Prepara y muestra el modal de confirmación de eliminación para el producto seleccionado.
   * 
   * @param {Product} product - El objeto del producto que se desea eliminar.
   */
  confirmDeleteProduct(product: Product) {
    this.productToDelete = product;
    this.showDeleteModal = true;
    this.deleteErrorMsg = '';
    this.isDeleting = false;
  }

  /**
   * Cancela el proceso de eliminación y cierra el modal de confirmación.
   * También resetea los estados relacionados con la alerta de eliminación.
   */
  cancelDeleteProduct() {
    this.productToDelete = null;
    this.showDeleteModal = false;
    this.deleteErrorMsg = '';
    this.isDeleting = false;
  }

  /**
   * Ejecuta la solicitud de eliminación del producto seleccionado.
   * Llama al servicio de productos y maneja adecuadamente la respuesta (éxito o error).
   * 
   * @throws {Error} Lanza y atrapa un error si la solicitud de eliminación falla, actualizando el mensaje de error.
   * @returns {Promise<void>} Promesa que se resuelve al finalizar el proceso de eliminación.
   */
  async executeDeleteProduct() {
    if (!this.productToDelete) return;
    this.isDeleting = true;
    this.deleteErrorMsg = '';
    try {
      await this.productService.deleteProduct(this.productToDelete.id);
      this.cancelDeleteProduct(); // success: close and clear
    } catch (e: any) {
      this.deleteErrorMsg = e.message;
    } finally {
      this.isDeleting = false;
    }
  }

  /**
   * Solicita al servicio la descarga de un reporte del inventario en formato PDF.
   * Aplica el filtro por marca si hay una marca específica seleccionada (distinta de 'todas').
   */
  descargarInventario() {
    const filter = this.selectedMarca === 'todas' ? undefined : this.selectedMarca;
    this.productService.generarReporteInventario(filter);
  }

  /**
   * Solicita al servicio la descarga de un reporte del inventario en formato Excel.
   * Aplica el filtro por marca si hay una marca específica seleccionada (distinta de 'todas').
   */
  descargarInventarioExcel() {
    const filter = this.selectedMarca === 'todas' ? undefined : this.selectedMarca;
    this.productService.generarReporteExcel(filter);
  }

  /**
   * Verifica si el usuario actual cuenta con rol de administrador.
   * 
   * @returns {boolean} Verdadero si el usuario tiene rol 'admin' o 'administrator', falso en caso contrario.
   */
  isAdmin() {
    return this.authService.hasRole(['admin', 'administrator']);
  }
}
