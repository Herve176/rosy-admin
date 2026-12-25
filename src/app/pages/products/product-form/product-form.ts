import { HttpEventType } from '@angular/common/http';
import { Component, DestroyRef, inject, OnDestroy, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { apiError, validationErrors } from '../../../core/api/errors';
import {
  ProductCatalog,
  ProductImage,
} from '../../../core/product-catalog';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-product-form',
  styleUrl: './product-form.scss',
  templateUrl: './product-form.html',
})
export class ProductForm implements OnDestroy {
  private readonly catalog = inject(ProductCatalog);
  private readonly router = inject(Router);
  private readonly destroy = inject(DestroyRef);
  private request?: Subscription;
  private readonly previewUrls = new Map<File, string>();
  private createdDuringThisForm = false;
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
  readonly images = signal<ProductImage[]>([]);
  readonly selectedFiles = signal<File[]>([]);
  readonly dragging = signal(false);
  readonly uploading = signal(false);
  readonly uploadProgress = signal(0);
  readonly uploadError = signal('');
  readonly replacingImageId = signal<number | null>(null);
  readonly replacementErrors = signal<Record<number, string>>({});
  readonly imageActionError = signal('');
  readonly failedReplacements = signal<Record<number, File>>({});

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

  ngOnDestroy() {
    for (const url of this.previewUrls.values()) URL.revokeObjectURL(url);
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
          this.images.set(item.images ?? []);
          this.loading.set(false);
        },
        error: (err) => {
          this.loading.set(false);
          this.loadError.set(apiError(err));
        },
      });
  }

  save() {
    if (this.loading() || this.loadError() || this.saving() || this.uploading())
      return;
    const amount = this.price.trim().replace(',', '.');
    const image =
      this.images().find((item) => item.is_primary)?.url ?? this.image.trim();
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
    this.uploadError.set('');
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
      next: (item) => {
        this.id = item.id;
        this.createdDuringThisForm ||= id === null;
        this.images.set(item.images ?? []);
        this.saving.set(false);
        if (this.selectedFiles().length) this.uploadSelectedFiles();
        else this.finishSave(this.createdDuringThisForm);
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

  selectFiles(event: Event) {
    const input = event.target as HTMLInputElement;
    this.addFiles(Array.from(input.files ?? []));
    input.value = '';
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.dragging.set(false);
    this.addFiles(Array.from(event.dataTransfer?.files ?? []));
  }

  preview(file: File) {
    let url = this.previewUrls.get(file);
    if (!url) {
      url = URL.createObjectURL(file);
      this.previewUrls.set(file, url);
    }
    return url;
  }

  removeSelectedFile(file: File) {
    this.selectedFiles.update((files) => files.filter((item) => item !== file));
    const url = this.previewUrls.get(file);
    if (url) URL.revokeObjectURL(url);
    this.previewUrls.delete(file);
  }

  uploadSelectedFiles() {
    const id = this.id;
    if (!id || this.uploading()) return;
    if (!this.selectedFiles().length) {
      return;
    }
    this.uploading.set(true);
    this.uploadError.set('');
    const uploadNext = () => {
      const file = this.selectedFiles()[0];
      if (!file) {
        this.uploading.set(false);
        this.uploadProgress.set(0);
        this.finishSave(this.createdDuringThisForm);
        return;
      }
      this.catalog
        .uploadImage(id, file)
        .pipe(takeUntilDestroyed(this.destroy))
        .subscribe({
          next: (event) => {
            if (event.type === HttpEventType.UploadProgress) {
              this.uploadProgress.set(
                event.total
                  ? Math.round((event.loaded / event.total) * 100)
                  : 0,
              );
            } else if (event.type === HttpEventType.Response && event.body) {
              this.images.update((images) =>
                [...images.filter((image) => image.id !== event.body!.id), event.body!]
                  .sort((a, b) => a.sort_order - b.sort_order),
              );
              if (event.body.is_primary) this.image = event.body.url;
              this.selectedFiles.update((files) => files.slice(1));
              const url = this.previewUrls.get(file);
              if (url) URL.revokeObjectURL(url);
              this.previewUrls.delete(file);
              this.uploadProgress.set(0);
              uploadNext();
            }
          },
          error: (err) => {
            this.uploading.set(false);
            this.uploadProgress.set(0);
            this.uploadError.set(`${file.name}: ${apiError(err)}`);
          },
        });
    };
    uploadNext();
  }

  setPrimary(image: ProductImage) {
    if (!this.id || image.is_primary) return;
    this.catalog
      .setPrimaryImage(this.id, image.id)
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe({
        next: (selected) =>
          {
            this.image = selected.url;
            this.images.update((images) =>
              images.map((item) => ({
                ...item,
                is_primary: item.id === selected.id,
              })),
            );
          },
        error: (err) => this.imageActionError.set(apiError(err)),
      });
  }

  moveImage(index: number, direction: -1 | 1) {
    if (!this.id) return;
    const images = [...this.images()];
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    [images[index], images[target]] = [images[target], images[index]];
    this.catalog
      .reorderImages(
        this.id,
        images.map((image) => image.id),
      )
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe({
        next: (ordered) => this.images.set(ordered),
        error: (err) => this.imageActionError.set(apiError(err)),
      });
  }

  removeImage(image: ProductImage) {
    if (!this.id) return;
    this.imageActionError.set('');
    this.catalog
      .removeImage(this.id, image.id)
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe({
        next: () => this.refreshImages(),
        error: (err) => this.imageActionError.set(apiError(err)),
      });
  }

  replaceImage(image: ProductImage, event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (file) this.sendReplacement(image, file);
  }

  retryReplacement(image: ProductImage) {
    const file = this.failedReplacements()[image.id];
    if (file) this.sendReplacement(image, file);
  }

  private sendReplacement(image: ProductImage, file: File) {
    const issue = this.fileIssue(file);
    if (issue) {
      this.replacementErrors.update((errors) => ({
        ...errors,
        [image.id]: issue,
      }));
      return;
    }
    if (!this.id) return;
    this.replacingImageId.set(image.id);
    this.failedReplacements.update((files) => ({ ...files, [image.id]: file }));
    this.replacementErrors.update((errors) => {
      const next = { ...errors };
      delete next[image.id];
      return next;
    });
    this.catalog
      .replaceImage(this.id, image.id, file)
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe({
        next: (replacement) => {
          this.images.update((images) =>
            images.map((item) =>
              item.id === replacement.id ? replacement : item,
            ),
          );
          if (replacement.is_primary) this.image = replacement.url;
          this.failedReplacements.update((files) => {
            const next = { ...files };
            delete next[image.id];
            return next;
          });
          this.replacingImageId.set(null);
        },
        error: (err) => {
          this.replacementErrors.update((errors) => ({
            ...errors,
            [image.id]: apiError(err),
          }));
          this.replacingImageId.set(null);
        },
      });
  }

  private refreshImages() {
    if (!this.id) return;
    this.catalog
      .listImages(this.id)
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe({
        next: (images) => {
          this.images.set(images);
          this.image = images.find((image) => image.is_primary)?.url ?? '';
        },
        error: (err) => this.imageActionError.set(apiError(err)),
      });
  }

  private addFiles(files: File[]) {
    this.uploadError.set('');
    const invalid = files.find((file) => this.fileIssue(file));
    if (invalid) {
      this.uploadError.set(`${invalid.name}: ${this.fileIssue(invalid)}`);
      return;
    }
    const combined = [...this.selectedFiles(), ...files];
    if (this.images().length + combined.length > 8) {
      this.uploadError.set('A product can have up to 8 images.');
      return;
    }
    this.selectedFiles.set(combined);
  }

  private fileIssue(file: File) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type))
      return 'Choose a JPEG, PNG or WebP image.';
    if (file.size > 5 * 1024 * 1024)
      return 'Images must be 5 MB or smaller.';
    return '';
  }

  private finishSave(isNew: boolean) {
    this.catalog.notification = isNew
      ? 'Product created.'
      : 'Product updated.';
    void this.router.navigateByUrl('/products', { replaceUrl: true });
  }
}
