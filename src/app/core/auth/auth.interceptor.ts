import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { API_BASE_URL, Auth } from './auth';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const token = inject(Auth).getAccessToken();
  const requestUrl = new URL(request.url, API_BASE_URL);
  const apiOrigin = new URL(API_BASE_URL).origin;

  if (!token || requestUrl.origin !== apiOrigin || requestUrl.pathname === '/login') {
    return next(request);
  }

  return next(request.clone({
    setHeaders: { Authorization: `Bearer ${token}` },
  }));
};
