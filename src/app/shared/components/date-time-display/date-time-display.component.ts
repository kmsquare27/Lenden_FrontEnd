import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-date-time-display',
  template: `
  <ng-container *ngIf="date;else noDate">
    <div class="flex flex-col items-start">
      <span class="date-text">{{ date | date : dateFormat : timezone }}</span>
      <small *ngIf="showTime" class="text-muted d-block time-text">{{ date | date : timeFormat : timezone }}</small>
    </div>
  </ng-container>
  <ng-template #noDate>
    <span class="text-muted">--</span>
  </ng-template>
  `,
  styleUrls: ['./date-time-display.component.scss'],
  standalone: false
})
export class DateTimeDisplayComponent {
  @Input() date: string | Date | null | undefined;
  @Input() dateFormat: string = 'MMM d, y';
  @Input() timeFormat: string = 'h:mm a';
  @Input() timezone: string = 'Asia/Dhaka';
  @Input() showTime: boolean = true;
}
