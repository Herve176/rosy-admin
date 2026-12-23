import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideRouter } from "@angular/router";
import { DashboardPage } from "./dashboard-page";

describe("DashboardPage", () => {
  let component: DashboardPage;
  let fixture: ComponentFixture<DashboardPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardPage],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });

  it("should show article details from the Article model", () => {
    const rows = fixture.nativeElement.querySelectorAll("tbody tr");

    expect(rows).toHaveLength(3);
    expect(rows[0].textContent).toContain("Botanical Glow Serum");
    expect(rows[0].textContent).toContain("A nourishing daily serum for a radiant complexion.");
    expect(rows[0].textContent).toContain("$42.00");
  });
});
