import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DataTable, DataTableColumn, DataTableRow } from '../../../shared/data-table/data-table';

@Component({
  imports: [DataTable, FormsModule, RouterLink],
  selector: 'app-customer-list',
  styleUrl: './customer-list.scss',
  templateUrl: './customer-list.html',
})
export class CustomerList {
  searchTerm = '';
  readonly columns: DataTableColumn[] = [
    { key: 'customer', label: 'CUSTOMER' },
    { key: 'email', label: 'EMAIL' },
    { key: 'orders', label: 'ORDERS' },
    { key: 'spent', label: 'LIFETIME SPEND' },
    { key: 'joined', label: 'CUSTOMER SINCE' },
  ];
  private readonly customers: DataTableRow[] = [
    { customer: 'Jessica Lee', email: 'jessica.lee@example.com', orders: 8, spent: '$1,240.00', joined: 'May 2023' },
    { customer: 'Michael Kim', email: 'michael.kim@example.com', orders: 4, spent: '$582.50', joined: 'Aug 2023' },
    { customer: 'Sofia Rivera', email: 'sofia.rivera@example.com', orders: 12, spent: '$2,091.00', joined: 'Jan 2023' },
    { customer: 'Daniel Park', email: 'daniel.park@example.com', orders: 2, spent: '$214.00', joined: 'Jun 2024' },
  ];

  get rows(): DataTableRow[] {
    const query = this.searchTerm.trim().toLowerCase();
    return this.customers.filter((customer) => `${customer['customer']} ${customer['email']}`.toLowerCase().includes(query));
  }
}
