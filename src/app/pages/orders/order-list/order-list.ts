import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DataTable, DataTableColumn, DataTableRow } from '../../../shared/data-table/data-table';

@Component({
  imports: [DataTable, FormsModule, RouterLink],
  selector: 'app-order-list',
  styleUrl: './order-list.scss',
  templateUrl: './order-list.html',
})
export class OrderList {
  searchTerm = '';
  statusFilter = 'All statuses';
  readonly columns: DataTableColumn[] = [
    { key: 'order', label: 'ORDER' },
    { key: 'customer', label: 'CUSTOMER' },
    { key: 'date', label: 'DATE' },
    { key: 'amount', label: 'AMOUNT' },
    { key: 'status', label: 'STATUS' },
  ];
  private readonly orders: DataTableRow[] = [
    { order: '#RO-2938', customer: 'Jessica Lee', date: 'Today', amount: '$248.00', status: 'Pending' },
    { order: '#RO-2937', customer: 'Michael Kim', date: 'Today', amount: '$125.50', status: 'Processing' },
    { order: '#RO-2936', customer: 'Sofia Rivera', date: 'Yesterday', amount: '$389.00', status: 'Shipped' },
    { order: '#RO-2935', customer: 'Daniel Park', date: 'Yesterday', amount: '$76.00', status: 'Delivered' },
    { order: '#RO-2934', customer: 'Nina Patel', date: 'Oct 18', amount: '$192.50', status: 'Processing' },
  ];

  get rows(): DataTableRow[] {
    const query = this.searchTerm.trim().toLowerCase();
    return this.orders.filter((order) => {
      const matchesQuery = `${order['order']} ${order['customer']}`.toLowerCase().includes(query);
      const matchesStatus = this.statusFilter === 'All statuses' || order['status'] === this.statusFilter;
      return matchesQuery && matchesStatus;
    });
  }
}
