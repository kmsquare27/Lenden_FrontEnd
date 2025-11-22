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
      <span class="text-content" [ngClass]="getClasses()">
        {{ displayText }}
      </span>
    </div>
  `,
  styleUrls: ['./tooltip-text.component.scss'],
  standalone: false
})
export class TooltipTextComponent {
  @Input() text: string | null | undefined = '';
  @Input() maxLength: number = 15;
  @Input() tooltipPosition: 'right' | 'left' | 'top' | 'bottom' = 'top';
  @Input() showDelay: number = 500;
  @Input() autoHide: boolean = false;
  @Input() ellipsis: string = '...';
  @Input() customClass: string | string[] = '';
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

  getClasses(): { [key: string]: boolean } {
    const classes: { [key: string]: boolean } = {
      'text-muted': !this.text || this.text.trim() === '' // Add muted class for empty text
    };

    // Add custom classes if provided
    if (this.customClass) {
      // Support both space-separated string and array of classes
      const customClasses = Array.isArray(this.customClass)
        ? this.customClass
        : this.customClass.split(' ').filter(cls => cls.trim());

      customClasses.forEach(cls => {
        if (cls.trim()) {
          classes[cls.trim()] = true;
        }
      });
    }

    return classes;
  }
}
