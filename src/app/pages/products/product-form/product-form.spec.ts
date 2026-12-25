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
  it('uses the account ID and normalizes decimal prices', () => {
    TestBed.inject(Auth).user.set({ id: 9, name: 'Rosy' });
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
      user_id: 9,
      name: 'Bougie',
      description: 'Cire',
      price: '12.50',
      image_url: null,
    });
    req.flush({}, { status: 422, statusText: 'Invalid' });
    expect(component.saving()).toBe(false);
    expect(component.error()).toBeTruthy();
  });
});
