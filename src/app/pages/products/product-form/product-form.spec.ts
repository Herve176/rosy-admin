import { HttpEventType, provideHttpClient } from '@angular/common/http';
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
        provideRouter([{ path: 'products', component: ProductForm }]),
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
      image_url: 'https://rosy.example.com/api/images/products/front.webp',
      images: [
        {
          id: 14,
          url: 'https://rosy.example.com/api/images/products/front.webp',
          thumbnail_url:
            'https://rosy.example.com/api/images/products/front-thumb.webp',
          is_primary: true,
          sort_order: 0,
        },
      ],
    });
    fixture.detectChanges();
    expect(component.name).toBe('Candle');
    expect(component.images()[0].is_primary).toBe(true);
    expect(
      (fixture.nativeElement.querySelector('.image-card img') as HTMLImageElement).src,
    ).toContain('front-thumb.webp');
    component.name = 'Prayer candle';
    component.save();
    const patch = http.expectOne({ method: 'PATCH', url });
    expect(patch.request.body).toEqual({
      name: 'Prayer candle',
      description: 'Wax',
      price: '12.00',
      image_url: 'https://rosy.example.com/api/images/products/front.webp',
    });
    patch.flush({}, { status: 403, statusText: 'Forbidden' });
    expect(component.error()).toContain('Access denied');
  });

  it('creates the article before uploading queued image files', () => {
    const http = TestBed.inject(HttpTestingController);
    const file = new File(['image'], 'product.webp', { type: 'image/webp' });
    component.name = 'Candle';
    component.description = 'Wax';
    component.price = '12.00';
    component.selectedFiles.set([file]);
    component.save();
    http.expectOne({ method: 'POST', url: API_BASE_URL + '/articles' }).flush({
      id: 9,
      name: 'Candle',
      description: 'Wax',
      price: '12.00',
      image_url: null,
    });

    const upload = http.expectOne({
      method: 'POST',
      url: API_BASE_URL + '/articles/9/images',
    });
    expect(upload.request.body instanceof FormData).toBe(true);
    const uploaded = (upload.request.body as FormData).get('image') as File;
    expect(uploaded.name).toBe(file.name);
    expect(uploaded.type).toBe(file.type);
    upload.event({
      type: HttpEventType.UploadProgress,
      loaded: 50,
      total: 100,
    });
    expect(component.uploadProgress()).toBe(50);
    upload.flush({
      id: 17,
      url: 'https://rosy.example.com/api/images/products/17.webp',
      thumbnail_url:
        'https://rosy.example.com/api/images/products/17-thumb.webp',
      is_primary: true,
      sort_order: 0,
    });
    expect(component.images()[0].id).toBe(17);
    expect(component.selectedFiles()).toHaveLength(0);
    expect(component.uploading()).toBe(false);
  });

  it('renders selected image previews before upload', () => {
    const createDescriptor = Object.getOwnPropertyDescriptor(
      URL,
      'createObjectURL',
    );
    const revokeDescriptor = Object.getOwnPropertyDescriptor(
      URL,
      'revokeObjectURL',
    );
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: () => 'blob:product-preview',
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      value: () => {},
    });
    try {
      component.selectedFiles.set([
        new File(['image'], 'preview.webp', { type: 'image/webp' }),
      ]);
      fixture.detectChanges();
      const preview = fixture.nativeElement.querySelector(
        '.image-card img',
      ) as HTMLImageElement;
      expect(preview.src).toBe('blob:product-preview');
      expect(preview.alt).toContain('preview.webp');
    } finally {
      fixture.destroy();
      if (createDescriptor)
        Object.defineProperty(URL, 'createObjectURL', createDescriptor);
      else Reflect.deleteProperty(URL, 'createObjectURL');
      if (revokeDescriptor)
        Object.defineProperty(URL, 'revokeObjectURL', revokeDescriptor);
      else Reflect.deleteProperty(URL, 'revokeObjectURL');
    }
  });

  it('keeps a created article and failed files available for upload retry', () => {
    const http = TestBed.inject(HttpTestingController);
    const file = new File(['image'], 'product.png', { type: 'image/png' });
    component.name = 'Candle';
    component.description = 'Wax';
    component.price = '12.00';
    component.selectedFiles.set([file]);
    component.save();
    http.expectOne(API_BASE_URL + '/articles').flush({
      id: 13,
      name: 'Candle',
      description: 'Wax',
      price: '12.00',
      image_url: null,
    });
    http
      .expectOne(API_BASE_URL + '/articles/13/images')
      .flush(
        { message: 'Too large' },
        { status: 413, statusText: 'Too Large' },
      );
    expect(component.id).toBe(13);
    expect(component.selectedFiles()).toEqual([file]);
    expect(component.uploadError()).toContain(file.name);

    component.uploadSelectedFiles();
    http.expectOne(API_BASE_URL + '/articles/13/images').flush({
      id: 21,
      url: 'https://rosy.example.com/api/images/products/21.webp',
      thumbnail_url:
        'https://rosy.example.com/api/images/products/21-thumb.webp',
      is_primary: true,
      sort_order: 0,
    });
    expect(component.selectedFiles()).toHaveLength(0);
  });
});
