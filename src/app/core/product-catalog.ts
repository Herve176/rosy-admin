import {
  HttpClient,
  HttpEvent,
  HttpEventType,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { API_BASE_URL } from './auth/auth';

export interface ArticleInput {
  name: string;
  description: string;
  price: string;
  image_url: string | null;
}
export interface Article extends ArticleInput {
  id: number;
  user_id: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  images?: ProductImage[];
}

export interface ProductImage {
  id: number;
  url: string;
  thumbnail_url: string;
  is_primary: boolean;
  sort_order: number;
}

function productImage(value: ProductImage): ProductImage {
  if (
    !Number.isSafeInteger(value?.id) ||
    value.id < 1 ||
    typeof value.is_primary !== 'boolean' ||
    !Number.isSafeInteger(value.sort_order)
  ) {
    throw new Error('Invalid product image');
  }
  const imageUrl = (candidate: unknown) => {
    if (typeof candidate !== 'string' || !candidate.trim())
      throw new Error('Invalid product image URL');
    const url = new URL(candidate, API_BASE_URL);
    if (!isSafeImageUrl(url) || url.username || url.password)
      throw new Error('Invalid product image URL');
    return url.href;
  };
  return {
    id: value.id,
    url: imageUrl(value.url),
    thumbnail_url: imageUrl(value.thumbnail_url),
    is_primary: value.is_primary,
    sort_order: value.sort_order,
  };
}

function isSafeImageUrl(url: URL) {
  const api = new URL(API_BASE_URL);
  const localHttp =
    api.protocol === 'http:' &&
    ['localhost', '127.0.0.1', '[::1]'].includes(api.hostname);
  return url.protocol === 'https:' || (localHttp && url.origin === api.origin);
}

function article(value: Article): Article {
  if (
    !Number.isSafeInteger(value?.id) ||
    value.id < 1 ||
    typeof value.name !== 'string' ||
    typeof value.description !== 'string' ||
    !/^\d+(\.\d+)?$/.test(String(value.price))
  ) {
    throw new Error('Invalid article');
  }
  let image_url = null;
  if (typeof value.image_url === 'string' && value.image_url.trim()) {
    try {
      const url = new URL(value.image_url, API_BASE_URL);
      if (isSafeImageUrl(url) && !url.username && !url.password)
        image_url = url.href;
    } catch {
      /* Missing thumbnail */
    }
  }
  return {
    ...value,
    image_url,
    price: String(value.price),
    images: Array.isArray(value.images)
      ? value.images.map(productImage)
      : undefined,
  };
}

@Injectable({ providedIn: 'root' })
export class ProductCatalog {
  private readonly http = inject(HttpClient);
  private readonly endpoint = API_BASE_URL + '/articles';

  list() {
    return this.http
      .get<Article[]>(this.endpoint, { timeout: 10000 })
      .pipe(map((items) => items.map(article)));
  }

  notification = '';
  get(id: number) {
    return this.http
      .get<Article>(this.endpoint + '/' + id, { timeout: 10000 })
      .pipe(
        map((value) => {
          const item = article(value);
          if (item.id !== id) throw new Error('Unexpected product');
          return item;
        }),
      );
  }
  create(input: ArticleInput) {
    return this.http
      .post<Article>(this.endpoint, input, { timeout: 15000 })
      .pipe(map(article));
  }
  update(id: number, input: ArticleInput) {
    return this.http
      .patch<Article>(this.endpoint + '/' + id, input, { timeout: 15000 })
      .pipe(map(article));
  }
  listImages(id: number) {
    return this.http
      .get<ProductImage[]>(`${this.endpoint}/${id}/images`, { timeout: 10000 })
      .pipe(map((images) => images.map(productImage)));
  }
  uploadImage(id: number, file: File): Observable<HttpEvent<ProductImage>> {
    const form = new FormData();
    form.append('image', file, file.name);
    return this.http
      .request<ProductImage>(
        new HttpRequest('POST', `${this.endpoint}/${id}/images`, form, {
          reportProgress: true,
          timeout: 120000,
        }),
      )
      .pipe(
        map((event) => {
          if (event.type !== HttpEventType.Response) return event;
          if (!(event instanceof HttpResponse) || !event.body)
            throw new Error('Image upload returned no image.');
          return event.clone({ body: productImage(event.body) });
        }),
      );
  }
  replaceImage(id: number, imageId: number, file: File) {
    const form = new FormData();
    form.append('image', file, file.name);
    return this.http
      .put<ProductImage>(
        `${this.endpoint}/${id}/images/${imageId}`,
        form,
        { timeout: 120000 },
      )
      .pipe(map(productImage));
  }
  setPrimaryImage(id: number, imageId: number) {
    return this.http
      .patch<ProductImage>(
        `${this.endpoint}/${id}/images/${imageId}/primary`,
        {},
        { timeout: 15000 },
      )
      .pipe(map(productImage));
  }
  reorderImages(id: number, imageIds: number[]) {
    return this.http
      .patch<ProductImage[]>(`${this.endpoint}/${id}/images/reorder`, {
        image_ids: imageIds,
      })
      .pipe(map((images) => images.map(productImage)));
  }
  removeImage(id: number, imageId: number) {
    return this.http
      .delete<void>(`${this.endpoint}/${id}/images/${imageId}`, {
        observe: 'response',
        timeout: 15000,
      })
      .pipe(
        map((response) => {
          if (response.status !== 204) throw new Error('Unconfirmed deletion');
        }),
      );
  }
  remove(id: number) {
    return this.http
      .delete<void>(this.endpoint + '/' + id, {
        observe: 'response',
        timeout: 15000,
      })
      .pipe(
        map((response) => {
          if (response.status !== 204) throw new Error('Unconfirmed deletion');
        }),
      );
  }
}
