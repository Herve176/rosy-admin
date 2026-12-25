import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { map, tap } from 'rxjs';

export const API_BASE_URL = 'https://rosy.douxtelecom.com/api';
const TOKEN_STORAGE_KEY = 'rosy.access-token';
interface Profile {
  id: number;
  name: string;
}

function profile(value: Profile) {
  if (
    !Number.isSafeInteger(value?.id) ||
    value.id < 1 ||
    typeof value.name !== 'string'
  ) {
    throw new Error('Invalid account response');
  }
  return { id: value.id, name: value.name };
}

@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly http = inject(HttpClient);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly tokenState = signal(this.readStoredToken());
  readonly user = signal<Profile | null>(null);

  signIn(email: string, password: string) {
    return this.http
      .post<{ token: string; user: Profile }>(
        API_BASE_URL + '/login',
        { email, password },
        { timeout: 12000 },
      )
      .pipe(
        map((response) => {
          if (typeof response?.token !== 'string' || !response.token.trim())
            throw new Error('Missing token');
          const user = profile(response.user);
          const token = response.token.trim();
          try {
            sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
          } catch {
            /* Memory-only session */
          }
          this.tokenState.set(token);
          this.user.set(user);
        }),
      );
  }

  restore() {
    return this.http
      .get<Profile>(API_BASE_URL + '/users/me', { timeout: 10000 })
      .pipe(
        map(profile),
        tap((user) => this.user.set(user)),
      );
  }

  isAuthenticated() {
    return !!this.tokenState();
  }
  getAccessToken() {
    return this.tokenState();
  }

  clear() {
    this.tokenState.set(null);
    this.user.set(null);
    try {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch {
      /* Storage unavailable */
    }
  }

  signOut() {
    if (this.isAuthenticated())
      this.http
        .post(API_BASE_URL + '/logout', {}, { timeout: 8000 })
        .subscribe({
          error: () => {
            /* Local sign-out still applies */
          },
        });
    this.clear();
  }

  private readStoredToken() {
    try {
      return this.browser ? sessionStorage.getItem(TOKEN_STORAGE_KEY) : null;
    } catch {
      return null;
    }
  }
}
