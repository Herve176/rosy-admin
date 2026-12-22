import { Component, inject } from '@angular/core';
import { ProductCatalog } from '../../../core/product-catalog';
import { DataTable, DataTableColumn, DataTableRow } from '../../../shared/data-table/data-table';

@Component({
  imports: [DataTable],
  selector: 'app-inventory-list',
  styleUrl: './inventory-list.scss',
  templateUrl: './inventory-list.html',
})
export class InventoryList {
  readonly catalog = inject(ProductCatalog);
  readonly columns: DataTableColumn[] = [
    { key: 'product', label: 'PRODUCT' },
    { key: 'sku', label: 'SKU' },
    { key: 'category', label: 'CATEGORY' },
    { key: 'stock', label: 'AVAILABLE' },
    { key: 'status', label: 'STOCK STATUS' },
  ];

  get rows(): DataTableRow[] {
    return this.catalog.products().map((product) => ({
      product: product.name,
      sku: product.sku,
      category: product.category,
      stock: product.stock,
      status: product.stock === 0 ? 'Out of stock' : product.stock < 10 ? 'Low stock' : 'In stock',
    }));
  }
}
