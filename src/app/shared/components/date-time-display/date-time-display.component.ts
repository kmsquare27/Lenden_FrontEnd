import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-date-time-display',
  template: `
    <div class="flex flex-col items-start">
      <span class="date-text">{{ date | date : dateFormat : timezone }}</span>
      <small *ngIf="showTime" class="text-muted d-block time-text">{{ date | date : timeFormat : timezone }}</small>
    </div>
  `,
  styleUrls: ['./date-time-display.component.scss']
})
export class DateTimeDisplayComponent {
  @Input() date: string | Date | null | undefined;
  @Input() dateFormat: string = 'MMM d, y';
  @Input() timeFormat: string = 'h:mm a';
  @Input() timezone: string = 'Asia/Dhaka';
  @Input() showTime: boolean = true;
}
