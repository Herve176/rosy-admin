import { Router } from '@angular/router';
import { vi } from 'vitest';
import {
  HttpClient,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_BASE_URL, Auth } from './auth';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  let auth: Auth;
  let http: HttpClient;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    sessionStorage.removeItem('rosy.access-token');
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    auth = TestBed.inject(Auth);
    http = TestBed.inject(HttpClient);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
    sessionStorage.removeItem('rosy.access-token');
  });

  it('sends the in-memory token as a Bearer header to API requests', () => {
    auth.signIn('amara@example.com', 'password').subscribe();
    httpTesting.expectOne(`${API_BASE_URL}/login`).flush({
      token: 'jwt-token',
      user: {
        id: 1,
        name: 'Rosy',
        email: 'admin@example.invalid',
        is_admin: true,
      },
    });
    httpTesting.expectOne(API_BASE_URL + '/users/me').flush({
      id: 1,
      name: 'Rosy',
      email: 'admin@example.invalid',
      is_admin: true,
    });

    http.get(`${API_BASE_URL}/users/me`).subscribe();
    const request = httpTesting.expectOne(`${API_BASE_URL}/users/me`);

    expect(request.request.headers.get('Authorization')).toBe(
      'Bearer jwt-token',
    );
    request.flush([]);
  });

  it('does not attach the token to requests outside the API origin', () => {
    auth.signIn('amara@example.com', 'password').subscribe();
    httpTesting.expectOne(`${API_BASE_URL}/login`).flush({
      token: 'jwt-token',
      user: {
        id: 1,
        name: 'Rosy',
        email: 'admin@example.invalid',
        is_admin: true,
      },
    });
    httpTesting.expectOne(API_BASE_URL + '/users/me').flush({
      id: 1,
      name: 'Rosy',
      email: 'admin@example.invalid',
      is_admin: true,
    });

    http.get('https://example.test/data').subscribe();
    const request = httpTesting.expectOne('https://example.test/data');

    expect(request.request.headers.has('Authorization')).toBe(false);
    request.flush({});
  });
  it('clears the active session on rejected writes', () => {
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const user = {
      id: 1,
      name: 'Rosy',
      email: 'admin@example.invalid',
      is_admin: true,
    };
    auth.signIn(user.email, 'test').subscribe();
    httpTesting
      .expectOne(API_BASE_URL + '/login')
      .flush({ user, token: 'admin' });
    httpTesting.expectOne(API_BASE_URL + '/users/me').flush(user);
    http.get(API_BASE_URL + '/articles').subscribe();
    const read = httpTesting.expectOne(API_BASE_URL + '/articles');
    expect(read.request.headers.has('Authorization')).toBe(false);
    read.flush([]);
    http.delete(API_BASE_URL + '/articles/1').subscribe({ error: () => {} });
    const write = httpTesting.expectOne(API_BASE_URL + '/articles/1');
    expect(write.request.headers.get('Authorization')).toBe('Bearer admin');
    write.flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(auth.isAuthenticated()).toBe(false);
  });

  it('attaches bearer auth to uploads without setting multipart Content-Type', () => {
    const user = {
      id: 1,
      name: 'Rosy',
      email: 'admin@example.invalid',
      is_admin: true,
    };
    auth.signIn(user.email, 'test').subscribe();
    httpTesting
      .expectOne(API_BASE_URL + '/login')
      .flush({ user, token: 'admin' });
    httpTesting.expectOne(API_BASE_URL + '/users/me').flush(user);

    const form = new FormData();
    form.append(
      'image',
      new File(['image'], 'product.webp', { type: 'image/webp' }),
    );
    http.post(API_BASE_URL + '/articles/12/images', form).subscribe();
    const upload = httpTesting.expectOne(API_BASE_URL + '/articles/12/images');
    expect(upload.request.headers.get('Authorization')).toBe('Bearer admin');
    expect(upload.request.headers.has('Content-Type')).toBe(false);
    upload.flush({});
  });
});
