import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  templateUrl: './empty-state.component.html',
  styleUrls: ['./empty-state.component.scss'],
  standalone: false
})
export class EmptyStateComponent {
  @Input() isLoading: boolean = true;
  @Input() isEmpty: boolean = false;
  @Input() emptyIcon: string = 'pi pi-inbox';
  @Input() emptyTitle: string = 'No Data Found';
  @Input() emptyMessage: string = 'There are currently no records to display.';
}
