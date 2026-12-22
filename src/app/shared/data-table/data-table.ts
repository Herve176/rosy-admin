import { Component, Input } from '@angular/core';
import { EmptyState } from '../empty-state/empty-state';

export interface DataTableColumn {
  key: string;
  label: string;
}

export type DataTableRow = Record<string, string | number>;

@Component({
  imports: [EmptyState],
  selector: 'app-data-table',
  styleUrl: './data-table.scss',
  templateUrl: './data-table.html',
})
export class DataTable {
  @Input() columns: DataTableColumn[] = [];
  @Input() rows: DataTableRow[] = [];
  @Input() emptyTitle = 'No records found';
  @Input() emptyDescription = 'Try changing your search or filters.';
}
