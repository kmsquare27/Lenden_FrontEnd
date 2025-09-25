import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-table-skeleton',
  templateUrl: './table-skeleton.component.html',
  styleUrls: ['./table-skeleton.component.scss']
})
export class TableSkeletonComponent {
  @Input() rows: number = 10;
  @Input() columns: number = 6;
  @Input() isLoading: boolean = true;
  @Input() isEmpty: boolean = false;
  @Input() emptyIcon: string = 'pi pi-inbox';
  @Input() emptyTitle: string = 'No Data Found';
  @Input() emptyMessage: string = 'There are currently no records to display.';
  @Input() showEmptyActions: boolean = false;

  // Generate array for rows
  get rowArray(): number[] {
    return Array.from({ length: this.rows }, (_, i) => i);
  }

  // Generate array for columns
  get columnArray(): number[] {
    return Array.from({ length: this.columns }, (_, i) => i);
  }
}
