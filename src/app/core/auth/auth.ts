import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { map, Observable, tap } from 'rxjs';

export const API_BASE_URL = 'http://localhost:8080';
const LOGIN_ENDPOINT = `${API_BASE_URL}/login`;
const TOKEN_STORAGE_KEY = 'rosy.access-token';

@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly http = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly tokenState = signal<string | null>(this.readStoredToken());

  signIn(login: string, password: string): Observable<void> {
    return this.http.post<unknown>(LOGIN_ENDPOINT, { login, password }).pipe(
      map(readToken),
      tap((token) => {
        this.storage?.setItem(TOKEN_STORAGE_KEY, token);
        this.tokenState.set(token);
      }),
      map(() => undefined),
    );
  }

  isAuthenticated(): boolean {
    return this.tokenState() !== null;
  }

  getAccessToken(): string | null {
    return this.tokenState();
  }

  signOut(): void {
    this.storage?.removeItem(TOKEN_STORAGE_KEY);
    this.tokenState.set(null);
  }

  private readStoredToken(): string | null {
    return this.storage?.getItem(TOKEN_STORAGE_KEY) ?? null;
  }

  private get storage(): Storage | null {
    return isPlatformBrowser(this.platformId) ? sessionStorage : null;
  }
}

function readToken(response: unknown): string {
  if (
    typeof response !== 'object' ||
    response === null ||
    !('token' in response) ||
    typeof response.token !== 'string' ||
    response.token.trim() === ''
  ) {
    throw new Error('Login API returned an invalid token response.');
  }

  return response.token.trim();
}
