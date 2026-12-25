import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { API_BASE_URL, Auth } from './auth';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith(API_BASE_URL + '/')) return next(request);
  const auth = inject(Auth);
  const router = inject(Router);
  const path = request.url.slice(API_BASE_URL.length);
  const token = auth.getAccessToken();
  const write =
    request.method !== 'GET' &&
    /^\/articles(?:\/[1-9]\d*)?(?:\/(?:image|images)(?:\/[1-9]\d*)?(?:\/(?:primary|reorder))?)?$/.test(
      path,
    );
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (
    token &&
    (write || path === '/users/me' || path === '/logout') &&
    !request.headers.has('Authorization')
  )
    headers['Authorization'] = 'Bearer ' + token;
  return next(request.clone({ setHeaders: headers, redirect: 'error' })).pipe(
    tap({
      error: (err) => {
        if (
          token &&
          token === auth.getAccessToken() &&
          headers['Authorization'] &&
          (err.status === 401 || err.status === 403)
        ) {
          auth.clear();
          auth.notice.set(
            err.status === 401
              ? 'Session expired. Please sign in again.'
              : 'Access denied. Sign in with an administrator account.',
          );
          void router.navigate(['/auth/sign-in'], {
            queryParams: { returnUrl: router.url },
            replaceUrl: true,
          });
        }
      },
    }),
  );
};
