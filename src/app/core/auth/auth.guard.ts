import { map, catchError, of } from 'rxjs';
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from './auth';

export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(Auth);
  const router = inject(Router);

  const redirect = router.createUrlTree(['/auth/sign-in'], {
    queryParams: { returnUrl: state.url },
  });
  if (!auth.isAuthenticated()) return redirect;
  if (auth.user()) return true;
  return auth.restore().pipe(
    map(() => true),
    catchError(() => {
      auth.clear();
      return of(redirect);
    }),
  );
};
