import { Component, EventEmitter, Input, Output, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService, Product } from '../../../services/product.service';

/**
 * Componente modal para agregar o editar productos en el inventario.
 * Permite ingresar o modificar los detalles de un producto, gestionando 
 * las interacciones mediante ProductService.
 */
@Component({
    selector: 'app-add-product-modal',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './add-product-modal.component.html',
    styleUrl: './add-product-modal.component.css'
})
export class AddProductModalComponent implements OnInit {
    /**
     * Producto a editar. Si es nulo, el componente se inicializa en modo de creación.
     * @type {Product | null}
     */
    @Input() editProduct: Product | null = null;

    /**
     * Evento emitido para notificar al componente padre que debe cerrar el modal.
     * @type {EventEmitter<void>}
     */
    @Output() closeModal = new EventEmitter<void>();

    /**
     * Servicio inyectado para gestionar las operaciones relacionadas con los productos.
     * @type {ProductService}
     */
    productService = inject(ProductService);

    /**
     * Indicador de estado que muestra si se está realizando una operación de guardado.
     * Útil para deshabilitar botones y mostrar indicadores de carga.
     * @type {boolean}
     */
    isSaving = false;

    /**
     * Mensaje de error para notificar al usuario sobre fallos de validación o del servicio.
     * @type {string}
     */
    errorMsg = '';

    /**
     * Objeto que representa el formulario del producto. Contiene todos los campos
     * necesarios para crear o editar un producto y se inicializa con valores por defecto.
     */
    productForm: Partial<Product> & { codigo: string, name: string, marca: string, price: number, stock: number, fechaCompra: string, unidadEntrada: string } = {
        codigo: '',
        name: '',
        marca: 'TRUPER',
        price: 0,
        stock: 0,
        fechaCompra: new Date().toISOString().split('T')[0],
        unidadEntrada: ''
    };

    /**
     * Método del ciclo de vida de Angular.
     * Se ejecuta al inicializar el componente y carga los datos del producto a editar 
     * en el formulario si se ha proporcionado uno.
     * 
     * @returns {void}
     */
    ngOnInit() {
        if (this.editProduct) {
            this.productForm = {
                id: this.editProduct.id,
                codigo: this.editProduct.codigo || '',
                name: this.editProduct.name,
                marca: this.editProduct.marca,
                price: this.editProduct.price,
                stock: this.editProduct.stock,
                fechaCompra: this.editProduct.fechaCompra || '',
                unidadEntrada: this.editProduct.unidadEntrada || ''
            };
        }
    }

    /**
     * Cierra el modal emitiendo el evento correspondiente hacia el componente padre.
     * 
     * @returns {void}
     */
    close() {
        this.closeModal.emit();
    }

    /**
     * Guarda el producto ingresado en el formulario.
     * Realiza validaciones de los campos obligatorios antes de llamar al servicio 
     * para crear o actualizar el producto. Maneja los estados de guardado y los errores.
     * 
     * @returns {Promise<void>} Promesa que se resuelve cuando finaliza el proceso.
     */
    async save() {
        if (!this.productForm.name || !this.productForm.marca) {
            this.errorMsg = 'El nombre y la marca son obligatorios.';
            return;
        }

        this.isSaving = true;
        this.errorMsg = '';

        try {
            if (this.editProduct) {
                const success = await this.productService.updateProduct(
                    { ...this.productForm, id: this.productForm.id || this.editProduct.id } as Product,
                    this.editProduct.id
                );
                if (!success) {
                    this.errorMsg = 'Error al actualizar el producto. Verifique los datos.';
                    return;
                }
            } else {
                await this.productService.addProduct(this.productForm);
            }
            this.close();
        } catch (e: any) {
            this.errorMsg = e?.error?.message || 'Error al guardar el producto.';
        } finally {
            this.isSaving = false;
        }
    }
}
