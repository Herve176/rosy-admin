import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideRouter } from "@angular/router";
import { OrderList } from "./order-list";

describe("OrderList", () => {
  let component: OrderList;
  let fixture: ComponentFixture<OrderList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrderList],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(OrderList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });

  it("filters sample orders by status and customer search", () => {
    component.statusFilter = "Pending";
    component.searchTerm = "Jessica";

    expect(component.rows).toHaveLength(1);
    expect(component.rows[0]["order"]).toBe("#RO-2938");
  });
});
