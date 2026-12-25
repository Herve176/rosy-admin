import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { API_BASE_URL, Auth } from './auth';

describe('Auth', () => {
  let service: Auth;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    sessionStorage.removeItem('rosy.access-token');
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(Auth);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
    sessionStorage.removeItem('rosy.access-token');
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('keeps the API token in memory and clears it on sign-out', () => {
    service.signIn('amara@example.com', 'password').subscribe();

    const request = httpTesting.expectOne(
      'https://rosy.douxtelecom.com/api/login',
    );
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      email: 'amara@example.com',
      password: 'password',
    });
    request.flush({
      token: 'session-token',
      user: {
        id: 1,
        name: 'Rosy',
        email: 'admin@example.invalid',
        is_admin: true,
      },
    });
    const me = httpTesting.expectOne(API_BASE_URL + '/users/me');
    expect(me.request.headers.get('Authorization')).toBe(
      'Bearer session-token',
    );
    me.flush({
      id: 1,
      name: 'Rosy',
      email: 'admin@example.invalid',
      is_admin: true,
    });

    expect(service.isAuthenticated()).toBe(true);
    expect(sessionStorage.getItem('rosy.access-token')).toBeNull();

    service.signOut();
    httpTesting
      .expectOne('https://rosy.douxtelecom.com/api/logout')
      .flush(null);

    expect(service.isAuthenticated()).toBe(false);
    expect(sessionStorage.getItem('rosy.access-token')).toBeNull();
  });

  it('rejects a login response without a token', () => {
    let responseError: unknown;
    service.signIn('amara@example.com', 'password').subscribe({
      error: (error: unknown) => (responseError = error),
    });

    httpTesting
      .expectOne('https://rosy.douxtelecom.com/api/login')
      .flush({ accessToken: 'wrong-shape' });

    expect(responseError).toBeInstanceOf(Error);
    expect(service.isAuthenticated()).toBe(false);
  });

  it('rejects a customer session and revokes its token', () => {
    let refused = false;
    service.signIn('a', 'b').subscribe({ error: () => (refused = true) });
    httpTesting.expectOne(API_BASE_URL + '/login').flush({
      token: 'customer',
      user: { id: 2, name: 'A', email: 'a@example.invalid', is_admin: false },
    });
    expect(refused).toBe(true);
    expect(service.isAuthenticated()).toBe(false);
    httpTesting.expectOne(API_BASE_URL + '/logout').flush(null);
  });
  it('rejects a role mismatch during verification', () => {
    const user = {
      id: 1,
      name: 'A',
      email: 'a@example.invalid',
      is_admin: true,
    };
    service.signIn('a', 'b').subscribe({ error: () => {} });
    httpTesting
      .expectOne(API_BASE_URL + '/login')
      .flush({ user, token: 'admin' });
    httpTesting
      .expectOne(API_BASE_URL + '/users/me')
      .flush({ ...user, is_admin: false });
    expect(service.isAuthenticated()).toBe(false);
    httpTesting.expectOne(API_BASE_URL + '/logout').flush(null);
  });
});
