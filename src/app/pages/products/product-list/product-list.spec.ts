import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideRouter } from "@angular/router";
import { ProductList } from "./product-list";

describe("ProductList", () => {
  let component: ProductList;
  let fixture: ComponentFixture<ProductList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductList],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });

  it("shows products added during the current session", () => {
    component.catalog.add({
      name: "Test balm",
      sku: "ROS-099",
      category: "Skincare",
      price: 18,
      stock: 5,
    });

    expect(component.rows.some((row) => row["sku"] === "ROS-099")).toBe(true);
  });
});
