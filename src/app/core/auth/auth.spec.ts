import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { Auth } from './auth';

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

  it('stores the API token for this browser session and clears it on sign-out', () => {
    service.signIn('amara@example.com', 'password').subscribe();

    const request = httpTesting.expectOne(
      'https://rosy.douxtelecom.com/api/login',
    );
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      email: 'amara@example.com',
      password: 'password',
    });
    request.flush({ token: 'session-token', user: { id: 1, name: 'Rosy' } });

    expect(service.isAuthenticated()).toBe(true);
    expect(sessionStorage.getItem('rosy.access-token')).toBe('session-token');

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
});
