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

  it('sends the stored token as a Bearer header to API requests', () => {
    auth.signIn('amara@example.com', 'password').subscribe();
    httpTesting.expectOne(`${API_BASE_URL}/login`).flush({
      token: 'jwt-token',
      user: { id: 1, name: 'Rosy' },
    });

    http.get(`${API_BASE_URL}/products`).subscribe();
    const request = httpTesting.expectOne(`${API_BASE_URL}/products`);

    expect(request.request.headers.get('Authorization')).toBe(
      'Bearer jwt-token',
    );
    request.flush([]);
  });

  it('does not attach the token to requests outside the API origin', () => {
    auth.signIn('amara@example.com', 'password').subscribe();
    httpTesting.expectOne(`${API_BASE_URL}/login`).flush({
      token: 'jwt-token',
      user: { id: 1, name: 'Rosy' },
    });

    http.get('https://example.test/data').subscribe();
    const request = httpTesting.expectOne('https://example.test/data');

    expect(request.request.headers.has('Authorization')).toBe(false);
    request.flush({});
  });
});
