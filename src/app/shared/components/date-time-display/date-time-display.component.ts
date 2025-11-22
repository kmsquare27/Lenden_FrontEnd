import { Component, Input } from '@angular/core';
import { formatDistance } from 'date-fns';

@Component({
  selector: 'app-date-time-display',
  template: `
    <ng-container *ngIf="date; else noDate">
      <div class="flex flex-col items-start">
        <!-- Date-only mode: display only date -->
        <ng-container *ngIf="displayMode === 'date-only'">
          <span class="date-text">{{ date | date: dateFormat : timezone }}</span>
        </ng-container>

        <!-- Time-only mode: display only time (no muted text) -->
        <ng-container *ngIf="displayMode === 'time-only'">
          <span class="time-text">{{ date | date: timeFormat : timezone }}</span>
        </ng-container>

        <!-- Elapsed mode: display elapsed time on a single line -->
        <ng-container *ngIf="displayMode === 'elapsed'">
          <span
            class="date-text truncate whitespace-nowrap"
            [pTooltip]="getElapsedTimeDisplay(date)"
            tooltipPosition="top"
          >
            {{ getElapsedTimeDisplay(date) }}
          </span>
        </ng-container>

        <!-- Date-time mode (default): display both date and time -->
        <ng-container *ngIf="displayMode === 'date-time'">
          <span class="date-text">{{ date | date: dateFormat : timezone }}</span>
          <small class="text-surface-500 d-block time-text">{{ date | date: timeFormat : timezone }}</small>
        </ng-container>
      </div>
    </ng-container>
    <ng-template #noDate>
      <span class="text-muted">--</span>
    </ng-template>
  `,
  styleUrls: ['./date-time-display.component.scss'],
  standalone: false,
})
export class DateTimeDisplayComponent {
  @Input() date: string | Date | null | undefined;
  @Input() dateFormat: string = 'MMM d, y';
  @Input() timeFormat: string = 'h:mm a';
  @Input() timezone: string = 'Asia/Dhaka';
  @Input() displayMode: 'date-time' | 'date-only' | 'time-only' | 'elapsed' = 'date-time';

  /**
   * Get elapsed time display using date-fns
   * @param createdDate - The date to calculate elapsed time from
   * @returns Formatted elapsed time string (e.g., "2 hours ago")
   */
  getElapsedTimeDisplay(createdDate: string | Date): string {
    return formatDistance(new Date(createdDate), new Date(), { addSuffix: true });
  }
}
