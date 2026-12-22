import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  styleUrl: './empty-state.scss',
  templateUrl: './empty-state.html',
})
export class EmptyState {
  @Input() title = 'Nothing here yet';
  @Input() description = '';
}
