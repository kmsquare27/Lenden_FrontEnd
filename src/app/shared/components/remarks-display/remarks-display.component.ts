import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-remarks-display',
  template: `
    <ng-container *ngIf="remarks; else noRemarks">
      <ng-container *ngIf="!isLong; else longContent">
        <span class="whitespace-normal break-words">{{ remarks }}</span>
      </ng-container>
      <ng-template #longContent>
        <span class="whitespace-normal break-words">
          {{ truncatedRemarks }}<ng-container *ngIf="showEllipsis">...</ng-container>
        </span>
        <p-button
          [label]="buttonLabel"
          [icon]="icon"
          [styleClass]="buttonConfig.styleClass"
          [link]="buttonConfig.link"
          [variant]="buttonConfig.variant"
          [severity]="buttonConfig.severity"
          (onClick)="remarksPopover.toggle($event)">
        </p-button>
        <p-popover #remarksPopover appendTo="body">
          <div [class]="panelClass">
            {{ remarks }}
          </div>
        </p-popover>
      </ng-template>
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
  // Align with PrimeNG Button severity options
  private static readonly SEVERITIES = ['secondary','success','info','warn','help','danger','contrast'] as const;
  @Input() buttonConfig: {variant:  "text" | "outlined" | undefined, link: boolean, severity: typeof RemarksDisplayComponent.SEVERITIES[number] | undefined, styleClass: string} = {variant: 'text', link: true, severity: 'secondary', styleClass: ''};
  @Input() panelClass: string = 'p-3 max-w-[300px] text-md text-gray-700 whitespace-normal break-words leading-relaxed';
  @Input() emptyText: string = '--';
  @Input() threshold: number = 20;
  @Input() buttonLabel: string = 'View more';
  @Input() showEllipsis: boolean = true;

  get isLong(): boolean {
    const len = (this.remarks?.trim().length) ?? 0;
    return this.threshold > 0 && len > this.threshold;
  }

  get truncatedRemarks(): string {
    const text = (this.remarks ?? '').trim();
    if (!this.threshold || text.length <= this.threshold) {
      return text;
    }
    return text.slice(0, this.threshold);
  }
}
