import { Component } from '@angular/core';
import { ProductList } from '../../products/product-list/product-list';

@Component({
  imports: [ProductList],
  selector: 'app-dashboard-page',
  templateUrl: './dashboard-page.html',
  styleUrl: './dashboard-page.scss',
})
export class DashboardPage {}
