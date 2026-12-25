import { DecimalPipe } from '@angular/common';
import {
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Article, ProductCatalog } from '../../../core/product-catalog';

@Component({
  imports: [DecimalPipe, RouterLink],
  selector: 'app-product-list',
  templateUrl: './product-list.html',
  styleUrl: './product-list.scss',
})
export class ProductList {
  private readonly catalog = inject(ProductCatalog);
  private readonly destroy = inject(DestroyRef);
  readonly overview = input(false);
  readonly items = signal<Article[]>([]);
  readonly loading = signal(false);
  readonly error = signal(false);
  readonly search = signal('');
  readonly pictured = computed(
    () => this.items().filter((item) => item.image_url).length,
  );
  readonly rows = computed(() => {
    const normalize = (text: string) =>
      text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
    const q = normalize(this.search().trim());
    return this.items().filter((item) =>
      normalize([item.id, item.name, item.description].join(' ')).includes(q),
    );
  });

  constructor() {
    this.load();
  }
  load() {
    this.loading.set(true);
    this.error.set(false);
    this.catalog
      .list()
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe({
        next: (items) => {
          this.items.set(items);
          this.loading.set(false);
        },
        error: () => {
          this.error.set(true);
          this.loading.set(false);
        },
      });
  }
}
