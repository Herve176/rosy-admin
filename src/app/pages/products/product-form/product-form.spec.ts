import { provideHttpClient } from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController,
} from '@angular/common/http/testing';
import { API_BASE_URL, Auth } from '../../../core/auth/auth';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ProductForm } from './product-form';

describe('ProductForm', () => {
  let component: ProductForm;
  let fixture: ComponentFixture<ProductForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductForm],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  it('omits ownership and normalizes decimal prices', () => {
    Object.assign(component, {
      name: 'Bougie',
      description: 'Cire',
      price: '12,5',
    });
    component.save();
    component.save();
    const req = TestBed.inject(HttpTestingController).expectOne(
      API_BASE_URL + '/articles',
    );
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      name: 'Bougie',
      description: 'Cire',
      price: '12.50',
      image_url: null,
    });
    req.flush(
      { errors: { price: ['Check price'] } },
      { status: 422, statusText: 'Invalid' },
    );
    expect(component.saving()).toBe(false);
    expect(component.error()).toBeTruthy();
    expect(component.fields()['price']).toBe('Check price');
  });

  it('loads the article and patches changes at its own ID', () => {
    const http = TestBed.inject(HttpTestingController);
    component.id = 7;
    component.load();
    const url = API_BASE_URL + '/articles/7';
    http.expectOne({ method: 'GET', url }).flush({
      id: 7,
      name: 'Candle',
      description: 'Wax',
      price: '12.00',
      image_url: null,
    });
    expect(component.name).toBe('Candle');
    component.name = 'Prayer candle';
    component.save();
    const patch = http.expectOne({ method: 'PATCH', url });
    expect(patch.request.body).toEqual({
      name: 'Prayer candle',
      description: 'Wax',
      price: '12.00',
      image_url: null,
    });
    patch.flush({}, { status: 403, statusText: 'Forbidden' });
    expect(component.error()).toContain('Access denied');
  });
});
