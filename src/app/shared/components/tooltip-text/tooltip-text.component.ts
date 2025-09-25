import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-tooltip-text',
  template: `
    <div class="text-cell"
         [pTooltip]="text || ''"
         [tooltipDisabled]="!shouldShowTooltip"
         [tooltipPosition]="tooltipPosition"
         [showDelay]="showDelay"
         [autoHide]="autoHide">
      <span class="text-content" [ngClass]="customClass">
        {{ displayText }}
      </span>
    </div>
  `,
  styleUrls: ['./tooltip-text.component.scss']
})
export class TooltipTextComponent {
  @Input() text: string | null | undefined = '';
  @Input() maxLength: number = 15;
  @Input() tooltipPosition: 'right' | 'left' | 'top' | 'bottom' = 'top';
  @Input() showDelay: number = 500;
  @Input() autoHide: boolean = false;
  @Input() ellipsis: string = '...';
  @Input() customClass: string = '';
  @Input() emptyReturnReplacer: string = '--';
  @Input() displayTooltip: boolean = true;

  get shouldShowTooltip(): boolean {
    return (this.text?.length ?? 0) > this.maxLength && this.displayTooltip;
  }

  get displayText(): string {
    if (!this.text) return this.emptyReturnReplacer;
    return this.text.length > this.maxLength
      ? this.text.slice(0, this.maxLength) + this.ellipsis
      : this.text;
  }
}
