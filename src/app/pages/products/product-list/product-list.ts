import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProductCatalog } from '../../../core/product-catalog';
import { DataTable, DataTableColumn, DataTableRow } from '../../../shared/data-table/data-table';

@Component({
  imports: [DataTable, FormsModule, RouterLink],
  selector: 'app-product-list',
  styleUrl: './product-list.scss',
  templateUrl: './product-list.html',
})
export class ProductList {
  readonly catalog = inject(ProductCatalog);
  searchTerm = '';
  readonly columns: DataTableColumn[] = [
    { key: 'name', label: 'PRODUCT' },
    { key: 'sku', label: 'SKU' },
    { key: 'category', label: 'CATEGORY' },
    { key: 'price', label: 'PRICE' },
    { key: 'stock', label: 'STOCK' },
    { key: 'status', label: 'STATUS' },
  ];

  get rows(): DataTableRow[] {
    const query = this.searchTerm.trim().toLowerCase();
    return this.catalog.products()
      .filter((product) => `${product.name} ${product.sku} ${product.category}`.toLowerCase().includes(query))
      .map((product) => ({
        name: product.name,
        sku: product.sku,
        category: product.category,
        price: `$${product.price.toFixed(2)}`,
        stock: product.stock,
        status: product.status,
      }));
  }
}
