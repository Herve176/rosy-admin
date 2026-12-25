import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from './auth';

export const authGuard: CanActivateFn = (_route, state) =>
  inject(Auth).isAuthenticated() ||
  inject(Router).createUrlTree(['/auth/sign-in'], {
    queryParams: { returnUrl: state.url },
  });
