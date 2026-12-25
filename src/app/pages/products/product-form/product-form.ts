import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProductCatalog } from '../../../core/product-catalog';
import { apiError, validationErrors } from '../../../core/api/errors';
import { Subscription } from 'rxjs';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-product-form',
  styleUrl: './product-form.scss',
  templateUrl: './product-form.html',
})
export class ProductForm {
  private readonly catalog = inject(ProductCatalog);
  private readonly router = inject(Router);
  private readonly destroy = inject(DestroyRef);
  private request?: Subscription;
  id: number | null = null;
  name = '';
  description = '';
  image = '';
  price = '';
  readonly loading = signal(false);
  readonly loadError = signal('');
  readonly saving = signal(false);
  readonly error = signal('');
  readonly fields = signal<Record<string, string>>({});

  constructor() {
    inject(ActivatedRoute)
      .paramMap.pipe(takeUntilDestroyed())
      .subscribe((params) => {
        const value = params.get('id');
        if (value === null) return;
        this.request?.unsubscribe();
        this.id = Number(value);
        if (!/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(this.id)) {
          this.loading.set(false);
          this.loadError.set('Invalid product ID.');
          this.id = null;
          return;
        }
        this.load();
      });
  }

  load() {
    if (!this.id) return;
    this.loading.set(true);
    this.loadError.set('');
    this.error.set('');
    this.fields.set({});
    this.request = this.catalog
      .get(this.id)
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe({
        next: (item) => {
          this.name = item.name;
          this.description = item.description;
          this.price = item.price;
          this.image = item.image_url ?? '';
          this.loading.set(false);
        },
        error: (err) => {
          this.loading.set(false);
          this.loadError.set(apiError(err));
        },
      });
  }

  save() {
    if (this.loading() || this.loadError() || this.saving()) return;
    const amount = this.price.trim().replace(',', '.');
    const image = this.image.trim();
    const fields: Record<string, string> = {};
    if (!this.name.trim()) fields['name'] = 'Enter a product name.';
    if (!this.description.trim())
      fields['description'] = 'Enter a description.';
    if (!/^\d{1,8}(\.\d{1,2})?$/.test(amount))
      fields['price'] =
        'Enter a value between 0 and 99,999,999.99 with up to two decimals.';
    if (image) {
      try {
        const url = new URL(image);
        if (url.protocol !== 'https:' || url.username || url.password)
          throw new Error();
      } catch {
        fields['image_url'] = 'Enter an HTTPS image address or leave it blank.';
      }
    }
    this.fields.set(fields);
    this.error.set('');
    if (Object.keys(fields).length) return;
    const [whole, fraction = ''] = amount.split('.');
    const input = {
      name: this.name.trim(),
      description: this.description.trim(),
      price: whole + '.' + fraction.padEnd(2, '0'),
      image_url: image || null,
    };
    this.saving.set(true);
    const id = this.id;
    const save = id
      ? this.catalog.update(id, input)
      : this.catalog.create(input);
    save.pipe(takeUntilDestroyed(this.destroy)).subscribe({
      next: () => {
        this.catalog.notification = id
          ? 'Product updated.'
          : 'Product created.';
        void this.router.navigateByUrl('/products', { replaceUrl: true });
      },
      error: (err) => {
        this.saving.set(false);
        this.fields.set(validationErrors(err));
        this.error.set(
          apiError(err) +
            (!id && (!err.status || err.status >= 500 || err.status === 200)
              ? ' Check the catalogue before retrying to avoid duplicates.'
              : ''),
        );
      },
    });
  }
}
