import { Component } from '@angular/core';

@Component({
  selector: 'app-reports-page',
  styleUrl: './reports-page.scss',
  templateUrl: './reports-page.html',
})
export class ReportsPage {
  readonly monthlySales = [
    { month: 'May', value: 42 },
    { month: 'Jun', value: 58 },
    { month: 'Jul', value: 51 },
    { month: 'Aug', value: 73 },
    { month: 'Sep', value: 66 },
    { month: 'Oct', value: 88 },
  ];
}
