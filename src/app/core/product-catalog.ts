import { Injectable, signal } from '@angular/core';

export interface CatalogProduct {
  id: number;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
  status: string;
}

@Injectable({ providedIn: 'root' })
export class ProductCatalog {
  private readonly productState = signal<CatalogProduct[]>([
    { id: 1, name: 'Botanical Glow Serum', sku: 'ROS-014', category: 'Skincare', price: 42, stock: 28, status: 'Active' },
    { id: 2, name: 'Rosewater Face Mist', sku: 'ROS-021', category: 'Skincare', price: 26, stock: 7, status: 'Low stock' },
    { id: 3, name: 'Daily Ritual Gift Set', sku: 'ROS-032', category: 'Gift sets', price: 68, stock: 0, status: 'Out of stock' },
    { id: 4, name: 'Soft Linen Candle', sku: 'ROS-045', category: 'Home', price: 34, stock: 46, status: 'Active' },
  ]);

  readonly products = this.productState.asReadonly();

  add(product: Omit<CatalogProduct, 'id' | 'status'>): void {
    const status = product.stock === 0 ? 'Out of stock' : product.stock < 10 ? 'Low stock' : 'Active';
    this.productState.update((products) => [{ ...product, id: Date.now(), status }, ...products]);
  }
}
