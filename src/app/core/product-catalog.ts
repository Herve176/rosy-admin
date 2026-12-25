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
      if (url.protocol === 'https:') image_url = url.href;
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

  create(userId: number, input: ArticleInput) {
    return this.http
      .post<Article>(
        this.endpoint,
        { ...input, user_id: userId },
        { timeout: 15000 },
      )
      .pipe(map(article));
  }
}
