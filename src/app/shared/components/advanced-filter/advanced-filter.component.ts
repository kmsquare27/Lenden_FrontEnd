import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { Popover } from 'primeng/popover';
import { format } from 'date-fns';
import { AdvancedFilterField, AdvancedFilterApplyEvent } from './advanced-filter.model';

@Component({
  selector: 'app-advanced-filter',
  templateUrl: './advanced-filter.component.html',
  styleUrls: ['./advanced-filter.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class AdvancedFilterComponent {
  @ViewChild(Popover) popover!: Popover;
  
  /** Field definitions */
  @Input() fields: AdvancedFilterField[] = [];
  /** Initial model (useful for edit/reset) */
  @Input() initialValues: Record<string, any> = {};
  /** Panel title */
  @Input() title: string = 'Advanced Filters';
  /** Show apply/reset buttons */
  @Input() showActions: boolean = true;
  /** Two column layout breakpoint */
  @Input() twoColumn: boolean = true;
  /** Popover width (e.g., '24rem', '400px', '50vw'). Default: '400px' */
  @Input() widthOfContainer: string = '400px';
  /** Default date format for all date fields: 'YYYY-MM-DD' (default) or 'ISO' (ISO 8601) */
  @Input() dateFormat: 'YYYY-MM-DD' | 'ISO' = 'YYYY-MM-DD';

  /** Emit when user applies filters */
  @Output() apply = new EventEmitter<AdvancedFilterApplyEvent>();
  /** Emit on reset */
  @Output() reset = new EventEmitter<void>();
  /** Emit on cancel/close */
  @Output() cancel = new EventEmitter<void>();

  /** Internal working model */
  model: Record<string, any> = {};

  ngOnInit() {
    this.model = { ...this.initialValues };
    console.log(this.model);
    
  }

  onApply() {
    const raw: Record<string, any> = {};
    for (const field of this.fields) {
      if (field.type === 'dateRange' && field.rangeKeys) {
        const range = this.model[field.key];
        if (range && Array.isArray(range) && range.length === 2 && range[0] && range[1]) {
          const format = field.dateFormat ?? this.dateFormat;
          raw[field.rangeKeys.from] = this.formatDate(range[0], format);
          raw[field.rangeKeys.to] = this.formatDate(range[1], format);
        }
        continue;
      }

      if (field.type === 'rangeNumber' && field.numberRangeKeys) {
        const range = this.model[field.key];
        if (range && typeof range === 'object' && (range.min !== undefined || range.max !== undefined)) {
          if (range.min !== undefined) raw[field.numberRangeKeys.min] = range.min;
          if (range.max !== undefined) raw[field.numberRangeKeys.max] = range.max;
        }
        continue;
      }

      // Format single date fields
      if (field.type === 'date' && this.model[field.key] instanceof Date) {
        const format = field.dateFormat ?? this.dateFormat;
        raw[field.key] = this.formatDate(this.model[field.key], format);
        continue;
      }

      raw[field.key] = this.model[field.key];
    }

    console.log('Raw',raw);
    const payload = this.sanitizePayload(raw);
    console.log('Sanitized',payload);

    this.apply.emit({ filters: payload });
    this.popover?.hide();
  }

  onReset() {
    this.model = {};
    this.reset.emit();
    this.popover?.hide();
  }

  onCancel() {
    this.cancel.emit();
    this.popover?.hide();
  }

  toggle(event: any) {
    this.popover?.toggle(event);
  }

  hide() {
    this.popover?.hide();
  }

  toDate(value: Date | string | undefined): Date | undefined {
    if (!value) return undefined;
    return typeof value === 'string' ? new Date(value) : value;
  }

  updateNumberRange(field: AdvancedFilterField, val: any, key: 'min' | 'max') {
    const current = this.model[field.key] || {};
    const updated = { ...current, [key]: val };
    this.model[field.key] = updated;
  }

  /** Remove empty entries from payload */
  private sanitizePayload(payload: Record<string, any>): Record<string, any> {
    const clean: Record<string, any> = {};
    Object.keys(payload).forEach(k => {
      const v = payload[k];
      const isEmptyString = typeof v === 'string' && v.trim() === '';
      const isNullish = v === null || v === undefined;
      const isEmptyArray = Array.isArray(v) && v.length === 0;
      // Treat Date objects as valid values, only drop truly empty plain objects
      const isPlainObject = typeof v === 'object' && !Array.isArray(v) && v !== null && !(v instanceof Date);
      const isEmptyObject = isPlainObject && Object.keys(v).length === 0;
      if (!(isNullish || isEmptyString || isEmptyArray || isEmptyObject)) {
        clean[k] = v;
      }
    });
    return clean;
  }

  /**
   * Format Date to string based on format type using date-fns
   * @param date Date object to format
   * @param formatType 'YYYY-MM-DD' (default) or 'ISO' (ISO 8601 string)
   * @returns Formatted date string
   */
  private formatDate(date: Date, formatType: 'YYYY-MM-DD' | 'ISO' = 'YYYY-MM-DD'): string {
    if (!(date instanceof Date) || isNaN(date.getTime())) {
      return '';
    }

    if (formatType === 'ISO') {
      return date.toISOString();
    }

    // YYYY-MM-DD format using date-fns
    return format(date, 'yyyy-MM-dd');
  }

  /** PrimeNG KeyFilter token based on field meta */
  getKeyFilter(field: AdvancedFilterField): string | undefined {
    const anyField: any = field as any;
    // allow explicit keyFilter override
    if (anyField.keyFilter) return anyField.keyFilter;
    // basic mapping by custom hint props
    if (anyField.validation === 'number' || anyField.numeric === true) return 'num';
    if (anyField.validation === 'alphanumeric' || anyField.alphanumeric === true) return 'alphanum';
    return undefined;
  }

  /** Max length helper if provided in field meta */
  getMaxLength(field: AdvancedFilterField): number | null {
    const anyField: any = field as any;
    return anyField.maxLength ?? anyField.maxlength ?? null;
  }

  /** Input mode helper for mobile keyboards */
  getInputMode(field: AdvancedFilterField): string | null {
    const anyField: any = field as any;
    if (anyField.validation === 'number' || anyField.numeric === true) return 'decimal';
    if (anyField.validation === 'alphanumeric' || anyField.alphanumeric === true) return 'text';
    return null;
  }

  /** Pattern helper for simple HTML validation */
  getPattern(field: AdvancedFilterField): string | null {
    const anyField: any = field as any;
    if (anyField.validation === 'alphanumeric' || anyField.alphanumeric === true) return '^[a-zA-Z0-9]*$';
    return null;
  }

  /** Whether there is any active (non-empty) filter value */
  get hasFilters(): boolean {
    const cleaned = this.sanitizePayload(this.model);
    return Object.keys(cleaned).length > 0;
  }
}
