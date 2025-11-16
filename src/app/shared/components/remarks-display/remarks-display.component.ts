import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-remarks-display',
  templateUrl: './remarks-display.component.html',
  styleUrls: ['./remarks-display.component.scss'],
  standalone: false,
})
export class RemarksDisplayComponent {
  @Input() remarks: string | null | undefined;
  @Input() icon: string = 'pi pi-comments';
  // Align with PrimeNG Button severity options
  private static readonly SEVERITIES = ['secondary', 'success', 'info', 'warn', 'help', 'danger', 'contrast'] as const;
  @Input() buttonConfig: {
    variant: 'text' | 'outlined' | undefined;
    link: boolean;
    severity: (typeof RemarksDisplayComponent.SEVERITIES)[number] | undefined;
    styleClass: string;
  } = { variant: undefined, link: true, severity: 'secondary', styleClass: '' };
  @Input() panelClass: string = 'p-3 max-w-[300px] text-md text-gray-700 whitespace-normal break-words leading-relaxed';
  @Input() emptyText: string = '--';
  @Input() threshold: number = 20;
  @Input() buttonLabel: string = 'View more';
  @Input() popoverTitle: string = '';
  @Input() showEllipsis: boolean = true;

  get isLong(): boolean {
    const len = this.remarks?.trim().length ?? 0;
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
