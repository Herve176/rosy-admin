import { ConfirmDialog } from '../../../shared/confirm-dialog/confirm-dialog';
import { apiError } from '../../../core/api/errors';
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
  imports: [DecimalPipe, RouterLink, ConfirmDialog],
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
  readonly error = signal('');
  readonly pending = signal<Article | null>(null);
  readonly deleting = signal(false);
  readonly notice = signal(this.catalog.notification);
  readonly deleteError = signal('');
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
    this.catalog.notification = '';
    this.load();
  }
  load() {
    this.loading.set(true);
    this.error.set('');
    this.deleteError.set('');
    this.catalog
      .list()
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe({
        next: (items) => {
          this.items.set(items);
          this.loading.set(false);
        },
        error: (err) => {
          this.error.set(apiError(err));
          this.loading.set(false);
        },
      });
  }

  confirmDelete() {
    const item = this.pending();
    if (!item || this.deleting()) return;
    this.pending.set(null);
    this.deleting.set(true);
    this.deleteError.set('');
    this.notice.set('');
    this.catalog
      .remove(item.id)
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe({
        next: () => {
          this.deleting.set(false);
          this.items.update((items) =>
            items.filter((row) => row.id !== item.id),
          );
          this.notice.set(item.name + ' was deleted.');
        },
        error: (err) => {
          this.deleting.set(false);
          this.deleteError.set(
            apiError(err) + ' Refresh to verify the catalogue.',
          );
        },
      });
  }
}
