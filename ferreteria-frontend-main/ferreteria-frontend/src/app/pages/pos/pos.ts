import { Component, computed, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService, Product } from '../../services/product.service';
import { MarcaIconService } from '../../services/marca-icon.service';
import { AuthService } from '../../services/auth.service';
import { SaleService } from '../../services/sale.service';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { API_BASE } from '../../../config/api.base';

/**
 * Componente principal para el Punto de Venta (POS).
 * Permite buscar productos, filtrarlos por marca, añadirlos a un carrito de compras,
 * calcular subtotales, impuestos y totales, además de realizar la venta (checkout)
 * y sugerir ventas cruzadas (cross-selling).
 */
@Component({
  selector: 'app-pos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pos.html',
  styleUrl: './pos.css',
})
export class Pos {
  /** Servicio para gestionar las operaciones de productos. */
  productService = inject(ProductService);
  /** Servicio para obtener y actualizar los iconos asociados a las marcas. */
  iconService = inject(MarcaIconService);
  /** Servicio para gestionar la autenticación y autorización de usuarios. */
  authService = inject(AuthService);
  /** Servicio para registrar las ventas en el sistema. */
  saleService = inject(SaleService);
  /** Cliente HTTP para realizar peticiones externas, como el motor de IA para cross-selling. */
  http = inject(HttpClient);
  /** Referencia para forzar la detección de cambios en la vista. */
  cdr = inject(ChangeDetectorRef);

  /** Producto sugerido para venta cruzada basado en los productos agregados al carrito. */
  crossSellingSuggestion: Product | null = null;

  /** Texto de búsqueda introducido por el usuario. */
  searchQuery = '';
  /** Indica si se debe mostrar la lista de autocompletado en la búsqueda. */
  showAutocomplete = false;

  /** Marca de productos actualmente seleccionada para filtrar. Nulo si no hay filtro activo. */
  selectedBrand: string | null = null;
  /** Lista de marcas disponibles para filtrar productos en la vista. */
  brands = ['TRUPER', 'PRETUL', 'FOSET', 'VOLTECK', 'FIERO', 'HERMEX', 'Klintek'];

  /**
   * Selecciona o deselecciona una marca para filtrar los productos en la interfaz.
   * @param {string} marca - El nombre de la marca a seleccionar o alternar.
   */
  selectBrand(marca: string) {
    if (this.selectedBrand === marca) {
      this.selectedBrand = null;
    } else {
      this.selectedBrand = marca;
    }
  }

  // Global Config for IVA (Simulated stored locally)
  /** Porcentaje actual de IVA aplicado a las ventas, recuperado de la configuración local o 16% por defecto. */
  ivaPercentage = Number(localStorage.getItem('ferreteria_iva')) || 16;

  /**
   * Maneja el evento de entrada en el campo de búsqueda de productos.
   * Muestra el menú de autocompletado y realiza la búsqueda utilizando el servicio.
   * @returns {Promise<void>} Promesa que se resuelve al finalizar la búsqueda.
   */
  async onSearchInput() {
    this.showAutocomplete = true;
    await this.productService.searchProducts(this.searchQuery);
  }

  // Computed products for Autocomplete - filtra localmente por nombre, codigo o marca
  /**
   * Obtiene los resultados para mostrar en el menú de autocompletado de búsqueda.
   * Filtra los productos localmente por nombre, código o marca.
   * @returns {Product[]} Lista de productos que coinciden con la búsqueda (máximo 8 elementos).
   */
  get autocompleteResults() {
    const query = this.searchQuery.trim().toLowerCase();
    if (!query) return [];
    return this.productService.products()
      .filter(p =>
        p.name.toLowerCase().includes(query) ||
        (p.codigo && p.codigo.toLowerCase().includes(query)) ||
        p.marca.toLowerCase().includes(query)
      )
      .slice(0, 8);
  }

  // Computed products grouped by marca
  /**
   * Obtiene los productos disponibles agrupados por su marca correspondiente.
   * Aplica el filtro de marca si hay alguna seleccionada en `selectedBrand`.
   * @returns {Array<{marca: string, products: Product[]}>} Arreglo de objetos con la marca y su lista de productos.
   */
  get groupedProducts() {
    const products = this.productService.products();

    const filtered = products.filter(p => {
      return this.selectedBrand ? p.marca === this.selectedBrand : true;
    });

    const grouped: { [marca: string]: Product[] } = {};
    for (const p of filtered) {
      if (!grouped[p.marca]) {
        grouped[p.marca] = [];
      }
      grouped[p.marca].push(p);
    }

    return Object.keys(grouped).sort().map(marca => ({
      marca,
      products: grouped[marca]
    }));
  }

  // Simple cart state
  /** Estado del carrito de compras que contiene los productos agregados y sus cantidades. */
  cart: { product: Product, quantity: number }[] = [];

  /** Controla la visibilidad del modal para configurar el IVA. */
  showIvaModal = false;
  /** Almacena el valor temporal del porcentaje de IVA mientras se edita en el modal. */
  tempIvaPercentage = 0;
  /** Controla la visibilidad del modal de éxito tras finalizar una venta. */
  showSuccessModal = false;
  /** Mensaje de error a mostrar en la interfaz si falla el proceso de checkout. */
  checkoutError = '';

  /**
   * Calcula el subtotal del carrito (suma del precio por cantidad de todos los artículos).
   * @returns {number} Subtotal de la compra sin impuestos.
   */
  get cartSubtotal() {
    return this.cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  }

  /**
   * Calcula el importe del impuesto (IVA) aplicable al subtotal del carrito.
   * @returns {number} Cantidad correspondiente a impuestos de la compra actual.
   */
  get cartTax() {
    return this.cartSubtotal * (this.ivaPercentage / 100);
  }

  /**
   * Calcula el total final a pagar del carrito (subtotal + impuestos).
   * @returns {number} Total de la compra.
   */
  get cartTotal() {
    return this.cartSubtotal + this.cartTax;
  }

  /**
   * Evento que se dispara al hacer foco en la barra de búsqueda, para mostrar el autocompletado.
   */
  onSearchFocus() {
    this.showAutocomplete = true;
  }

  /**
   * Evento que se dispara al quitar el foco de la barra de búsqueda, para ocultar el autocompletado con un pequeño retardo.
   */
  onSearchBlur() {
    setTimeout(() => {
      this.showAutocomplete = false;
    }, 200);
  }

  /**
   * Ejecuta la búsqueda forzando la actualización de los productos en el servicio y oculta el menú de autocompletado.
   */
  executeSearch() {
    this.showAutocomplete = false;
    this.productService.searchProducts(this.searchQuery);
  }

  /**
   * Selecciona un producto desde la lista de autocompletado, lo añade al carrito,
   * limpia el input de búsqueda y recarga los productos.
   * @param {Product} product - El producto seleccionado en el menú.
   */
  selectAutocompleteItem(product: Product) {
    this.addToCart(product);
    this.searchQuery = '';
    this.showAutocomplete = false;
    this.productService.loadProducts();
  }

  /**
   * Añade un producto al carrito de compras. Si el producto ya existe en el carrito,
   * incrementa su cantidad si hay stock suficiente. Solicita además una recomendación de venta cruzada en segundo plano.
   * @param {Product} product - El producto a añadir al carrito.
   */
  addToCart(product: Product) {
    if (product.stock <= 0) return;

    this.crossSellingSuggestion = null;

    const existing = this.cart.find(i => i.product.id === product.id);
    if (existing) {
      if (existing.quantity < product.stock) {
        existing.quantity++;
      }
    } else {
      this.cart.push({ product, quantity: 1 });
    }

    // Ejecutar petición en segundo plano para no bloquear a la cajera
    this.fetchCrossSellingSuggestion(product.id);
  }

  /**
   * Consulta una recomendación de venta cruzada a través de la API basada en el producto recién agregado.
   * Maneja internamente posibles errores en la petición para no afectar la experiencia de usuario.
   * @private
   * @param {string} productId - Identificador del producto recién agregado al carrito.
   * @returns {Promise<void>} Promesa asíncrona que actualiza el estado de la sugerencia de venta cruzada.
   */
  private async fetchCrossSellingSuggestion(productId: string) {
    try {
      const endpoint = `${API_BASE}/ai/cross-selling/${productId}`;
      const rec = await firstValueFrom(this.http.get<Product>(endpoint));
      if (rec && rec.name) {
         this.crossSellingSuggestion = rec;
         this.cdr.detectChanges();
      }
    } catch (e) {
      // Silenciar error (ej. 404 si no hay recomendación)
    }
  }

  /**
   * Añade el producto sugerido por el sistema (venta cruzada) al carrito de compras y oculta la sugerencia.
   */
  addSuggestedToCart() {
    if (this.crossSellingSuggestion) {
      this.addToCart(this.crossSellingSuggestion);
      this.crossSellingSuggestion = null; // Hide after adding
    }
  }

  /**
   * Incrementa en 1 la cantidad de un artículo específico dentro del carrito, si el stock actual lo permite.
   * @param {number} index - Índice numérico del artículo en la lista del carrito.
   */
  increaseQuantity(index: number) {
    const item = this.cart[index];
    if (item.quantity < item.product.stock) {
      item.quantity++;
    }
  }

  /**
   * Disminuye en 1 la cantidad de un artículo específico dentro del carrito.
   * Si la cantidad llega a 1 y se presiona nuevamente, se remueve el artículo del carrito.
   * @param {number} index - Índice numérico del artículo en la lista del carrito.
   */
  decreaseQuantity(index: number) {
    const item = this.cart[index];
    if (item.quantity > 1) {
      item.quantity--;
    } else {
      this.removeFromCart(index);
    }
  }

  /**
   * Elimina completamente un artículo del carrito de compras dado su índice.
   * @param {number} index - Índice numérico del artículo a remover.
   */
  removeFromCart(index: number) {
    this.cart.splice(index, 1);
  }

  /**
   * Procesa el pago y registra la venta actual a través del servicio correspondiente.
   * Recarga el listado de productos tras registrar la venta con éxito, vacía el carrito
   * y muestra el modal de éxito. En caso de error, muestra el mensaje correspondiente en pantalla.
   * @returns {Promise<void>} Promesa que se resuelve al finalizar el proceso completo de checkout.
   * @throws {Error} Propaga un mensaje de error mediante `checkoutError` en la vista si falla la petición.
   */
  async checkout() {
    if (this.cart.length === 0) return;

    this.checkoutError = '';

    // NOTE: NO llamamos productService.updateProduct() aqui porque el backend
    // ya descuenta el stock automaticamente al registrar la venta (VentaService.registrarVenta).
    // Llamar updateProduct() ademas del addSale() causaria doble deduccion de stock.

    const currentUser = this.authService.currentUser();

    try {
      await this.saleService.addSale({
        items: this.cart.map(item => ({
          product: item.product,
          quantity: item.quantity
        })),
        subtotal: this.cartSubtotal,
        tax: this.cartTax,
        total: this.cartTotal,
        sellerName: currentUser?.name || 'Desconocido',
        sellerRole: currentUser?.role === 'admin' ? 'Coordinador' : (currentUser?.role === 'administrator' ? 'Administrador' : 'Empleado')
      });

      // Recargar productos del backend para mostrar el stock actualizado
      await this.productService.loadProducts();

      this.showSuccessModal = true;
      this.cart = [];
      this.searchQuery = '';
      this.showAutocomplete = false;

    } catch (error: any) {
      console.error('Error en checkout:', error);
      if (error?.error?.message) {
        this.checkoutError = error.error.message;
      } else {
        this.checkoutError = 'Error al procesar la venta. Intente nuevamente.';
      }
    }
  }

  /**
   * Cierra el modal de éxito de la venta.
   */
  closeSuccessModal() {
    this.showSuccessModal = false;
  }

  /**
   * Obtiene el icono o emoji representativo de una marca utilizando el servicio respectivo.
   * @param {string} marca - El nombre de la marca a consultar.
   * @returns {string} El icono en formato de cadena (emoji o texto) asociado a la marca.
   */
  getIcon(marca: string) {
    return this.iconService.getIcon(marca);
  }

  /**
   * Permite editar el icono asociado a una marca abriendo un cuadro de diálogo del navegador (prompt).
   * @param {string} marca - El nombre de la marca cuyo icono se desea editar.
   */
  editIcon(marca: string) {
    const newIcon = prompt(`Ingresa un nuevo emoji para la categoria "${marca}":`, this.getIcon(marca));
    if (newIcon && newIcon.trim() !== '') {
      this.iconService.updateIcon(marca, newIcon.trim());
    }
  }

  /**
   * Comprueba si el usuario actual autenticado tiene permisos de administrador o coordinador.
   * @returns {boolean} `true` si el usuario tiene rol de 'admin' o 'administrator', `false` de lo contrario.
   */
  isAdmin() {
    return this.authService.hasRole(['admin', 'administrator']);
  }

  /**
   * Prepara la interfaz para la edición del porcentaje de IVA.
   * Solo permite la apertura del modal si el usuario actual es administrador.
   */
  editIVA() {
    if (!this.isAdmin()) return;
    this.tempIvaPercentage = this.ivaPercentage;
    this.showIvaModal = true;
  }

  /**
   * Cancela el proceso de modificación del IVA, cerrando el modal correspondiente.
   */
  cancelIva() {
    this.showIvaModal = false;
  }

  /**
   * Confirma y aplica el nuevo porcentaje de IVA introducido,
   * guardándolo en el almacenamiento local del navegador y cerrando el modal de configuración.
   */
  confirmIva() {
    if (this.tempIvaPercentage !== null && this.tempIvaPercentage >= 0) {
      this.ivaPercentage = this.tempIvaPercentage;
      localStorage.setItem('ferreteria_iva', this.ivaPercentage.toString());
      this.showIvaModal = false;
    }
  }
}
