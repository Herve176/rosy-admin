import { provideHttpClient } from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController,
} from '@angular/common/http/testing';
import { API_BASE_URL, Auth } from '../../../core/auth/auth';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DashboardPage } from './dashboard-page';

describe('DashboardPage', () => {
  let component: DashboardPage;
  let fixture: ComponentFixture<DashboardPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardPage],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardPage);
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
});
