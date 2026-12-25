import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ProductCatalog } from '../../../core/product-catalog';
import { Auth } from '../../../core/auth/auth';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-product-form',
  styleUrl: './product-form.scss',
  templateUrl: './product-form.html',
})
export class ProductForm {
  private readonly catalog = inject(ProductCatalog);
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  name = '';
  description = '';
  image = '';
  price = '';
  readonly saving = signal(false);
  readonly error = signal('');

  save() {
    if (this.saving()) return;
    const user = this.auth.user();
    const amount = this.price.trim().replace(',', '.');
    if (
      !user ||
      !this.name.trim() ||
      !this.description.trim() ||
      !/^\d+(\.\d{1,2})?$/.test(amount)
    ) {
      this.error.set(
        'Enter a name, description and non-negative price with up to two decimal places.',
      );
      return;
    }
    const image = this.image.trim();
    if (image) {
      try {
        const url = new URL(image);
        if (url.protocol !== 'https:' || url.username || url.password)
          throw new Error();
      } catch {
        this.error.set('Use an HTTPS image address or leave it blank.');
        return;
      }
    }
    const [whole, fraction = ''] = amount.split('.');
    this.saving.set(true);
    this.error.set('');
    this.catalog
      .create(user.id, {
        name: this.name.trim(),
        description: this.description.trim(),
        price: whole + '.' + fraction.padEnd(2, '0'),
        image_url: image || null,
      })
      .subscribe({
        next: () => {
          if (this.auth.user() === user && this.router.url === '/products/new')
            void this.router.navigateByUrl('/products');
        },
        error: (err) => {
          this.saving.set(false);
          this.error.set(
            err.status === 422
              ? 'Check the product details and price.'
              : err.status === 403
                ? 'Access denied. Check your permissions.'
                : 'Save could not be confirmed. Refresh the catalogue before retrying to avoid duplicates.',
          );
        },
      });
  }
}
