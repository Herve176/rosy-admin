import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { finalize, map, switchMap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AdminRequired } from '../api/errors';

export const API_BASE_URL = environment.apiUrl;
export interface Profile {
  id: number;
  name: string;
  email: string;
  is_admin: boolean;
  email_verified_at: string | null;
  created_at: string;
  updated_at: string;
}
export interface LoginResponse {
  token: string;
  user: Profile;
}

function requireAdmin(user: Profile) {
  if (
    !Number.isSafeInteger(user?.id) ||
    user.id < 1 ||
    typeof user.name !== 'string' ||
    typeof user.email !== 'string'
  )
    throw new Error('Invalid profile');
  if (user.is_admin !== true) throw new AdminRequired();
  return user;
}

@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly http = inject(HttpClient);
  private readonly session = signal<LoginResponse | null>(null);
  readonly user = computed(() => this.session()?.user ?? null);
  readonly notice = signal('');

  constructor() {
    // Discard the previous version's browser session without trusting it.
    try {
      if (typeof sessionStorage !== 'undefined')
        sessionStorage.removeItem('rosy.access-token');
    } catch {
      /* Storage is optional. */
    }
  }

  signIn(email: string, password: string) {
    this.notice.set('');
    return this.http
      .post<LoginResponse>(
        API_BASE_URL + '/login',
        { email: email.trim(), password },
        { timeout: 12000 },
      )
      .pipe(
        switchMap((response) => {
          if (typeof response?.token !== 'string' || !response.token.trim())
            throw new Error('Invalid token');
          const token = response.token.trim();
          let account: Profile;
          try {
            account = requireAdmin(response.user);
          } catch (error) {
            this.revoke(token);
            throw error;
          }
          return this.http
            .get<Profile>(API_BASE_URL + '/users/me', {
              headers: { Authorization: 'Bearer ' + token },
              timeout: 10000,
              redirect: 'error',
            })
            .pipe(
              map((value) => {
                const user = requireAdmin(value);
                if (user.id !== account.id) throw new AdminRequired();
                this.session.set({ user, token });
              }),
              finalize(() => {
                if (this.getAccessToken() !== token) this.revoke(token);
              }),
            );
        }),
      );
  }

  isAuthenticated() {
    return !!this.getAccessToken() && this.user()?.is_admin === true;
  }
  getAccessToken() {
    return this.session()?.token;
  }
  clear() {
    this.session.set(null);
  }
  signOut() {
    const token = this.getAccessToken();
    this.clear();
    if (token) this.revoke(token);
  }
  private revoke(token: string) {
    this.http
      .post<void>(
        API_BASE_URL + '/logout',
        {},
        {
          headers: { Authorization: 'Bearer ' + token },
          timeout: 8000,
          redirect: 'error',
        },
      )
      .subscribe({
        error: () => {
          if (!this.isAuthenticated())
            this.notice.set(
              'Signed out locally. The server could not confirm token revocation.',
            );
        },
      });
  }
}
