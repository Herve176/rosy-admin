import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ProductCatalog } from '../../../core/product-catalog';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-product-form',
  styleUrl: './product-form.scss',
  templateUrl: './product-form.html',
})
export class ProductForm {
  private readonly catalog = inject(ProductCatalog);
  private readonly router = inject(Router);

  name = '';
  sku = '';
  category = 'Skincare';
  price: number | null = null;
  stock: number | null = null;

  save(): void {
    if (!this.name.trim() || !this.sku.trim() || this.price === null || this.stock === null) {
      return;
    }

    this.catalog.add({
      name: this.name.trim(),
      sku: this.sku.trim(),
      category: this.category,
      price: this.price,
      stock: this.stock,
    });
    void this.router.navigateByUrl('/products');
  }
}
