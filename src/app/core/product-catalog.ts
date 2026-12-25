import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';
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
      if (url.protocol === 'https:' && !url.username && !url.password)
        image_url = url.href;
    } catch {
      /* Missing thumbnail */
    }
  }
  return { ...value, image_url, price: String(value.price) };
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
