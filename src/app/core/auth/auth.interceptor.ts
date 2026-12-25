import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { API_BASE_URL, Auth } from './auth';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith(API_BASE_URL + '/')) return next(request);
  const auth = inject(Auth);
  const router = inject(Router);
  const token = auth.getAccessToken();
  const url = new URL(request.url);
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (
    token &&
    url.pathname.startsWith('/api/') &&
    url.pathname !== '/api/login'
  ) {
    headers['Authorization'] = 'Bearer ' + token;
  }
  return next(request.clone({ setHeaders: headers })).pipe(
    tap({
      error: (error) => {
        if (
          error.status === 401 &&
          headers['Authorization'] &&
          auth.getAccessToken() === token
        ) {
          auth.clear();
          if (url.pathname !== '/api/users/me')
            void router.navigate(['/auth/sign-in'], {
              queryParams: { returnUrl: router.url },
            });
        }
      },
    }),
  );
};
