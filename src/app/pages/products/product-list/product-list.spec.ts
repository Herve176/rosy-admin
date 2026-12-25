import { provideHttpClient } from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController,
} from '@angular/common/http/testing';
import { API_BASE_URL, Auth } from '../../../core/auth/auth';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ProductList } from './product-list';

describe('ProductList', () => {
  let component: ProductList;
  let fixture: ComponentFixture<ProductList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductList],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductList);
    component = fixture.componentInstance;
    TestBed.inject(HttpTestingController)
      .expectOne(API_BASE_URL + '/articles')
      .flush([
        {
          id: 7,
          name: 'Huile de prière',
          description: 'Flacon',
          price: '42.00',
        },
      ]);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows articles returned by the API', () => {
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Huile de prière');
    expect(text).toContain('42.00');
  });

  it('requires confirmation and removes a row after 204', () => {
    const http = TestBed.inject(HttpTestingController);
    fixture.nativeElement.querySelector('.actions button').click();
    fixture.detectChanges();
    http.expectNone(API_BASE_URL + '/articles/7');
    fixture.nativeElement
      .querySelector('.dialog-actions .secondary-button')
      .click();
    fixture.detectChanges();
    http.expectNone(API_BASE_URL + '/articles/7');
    fixture.nativeElement.querySelector('.actions button').click();
    fixture.detectChanges();
    fixture.nativeElement
      .querySelector('.dialog-actions .primary-button')
      .click();
    expect(component.items().length).toBe(1);
    http
      .expectOne({ method: 'DELETE', url: API_BASE_URL + '/articles/7' })
      .flush(null, { status: 204, statusText: 'No Content' });
    expect(component.items().length).toBe(0);
    expect(component.notice()).toContain('deleted');
  });
});
