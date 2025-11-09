import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-remarks-display',
  template: `
    <ng-container *ngIf="remarks; else noRemarks">
      <p-button
        [icon]="icon"
        [styleClass]="buttonClass"
        (onClick)="remarksPopover.toggle($event)">
      </p-button>
      <p-popover #remarksPopover appendTo="body">
        <div [class]="panelClass">
          {{ remarks }}
        </div>
      </p-popover>
    </ng-container>
    <ng-template #noRemarks>
      <span class="text-muted">{{ emptyText }}</span>
    </ng-template>
  `,
  styleUrls: ['./remarks-display.component.scss'],
  standalone: false
})
export class RemarksDisplayComponent {
  @Input() remarks: string | null | undefined;
  @Input() icon: string = 'pi pi-comments';
  @Input() buttonClass: string = 'p-button-rounded p-button-text p-button-small';
  @Input() panelClass: string = 'p-3 max-w-[300px] text-md text-gray-700 whitespace-normal break-words leading-relaxed';
  @Input() emptyText: string = '--';
}
