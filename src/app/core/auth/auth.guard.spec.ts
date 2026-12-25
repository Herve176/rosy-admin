import { Auth, API_BASE_URL } from './auth';
import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { authGuard } from './auth.guard';

describe('authGuard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    });
  });

  it('redirects unauthenticated users to sign-in with their requested URL', () => {
    const result = TestBed.runInInjectionContext(() =>
      authGuard(
        {} as ActivatedRouteSnapshot,
        { url: '/orders' } as RouterStateSnapshot,
      ),
    );

    expect(result).toBeInstanceOf(UrlTree);
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe(
      '/auth/sign-in?returnUrl=%2Forders',
    );
  });
  it('requires both login and administrator profile verification', () => {
    const user = {
      id: 1,
      name: 'Rosy',
      email: 'admin@example.invalid',
      is_admin: true,
    };
    const auth = TestBed.inject(Auth);
    const http = TestBed.inject(HttpTestingController);
    const guard = () =>
      TestBed.runInInjectionContext(() =>
        authGuard(
          {} as ActivatedRouteSnapshot,
          { url: '/products' } as RouterStateSnapshot,
        ),
      );
    auth.signIn(user.email, 'test').subscribe();
    http.expectOne(API_BASE_URL + '/login').flush({ user, token: 'admin' });
    expect(guard()).toBeInstanceOf(UrlTree);
    http.expectOne(API_BASE_URL + '/users/me').flush(user);
    expect(guard()).toBe(true);
    auth.clear();
    expect(guard()).toBeInstanceOf(UrlTree);
  });
});
