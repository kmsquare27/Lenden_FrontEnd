import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { Popover } from 'primeng/popover';
import { AdvancedFilterField, AdvancedFilterApplyEvent } from './advanced-filter.model';

@Component({
  selector: 'app-advanced-filter',
  templateUrl: './advanced-filter.component.html',
  styleUrls: ['./advanced-filter.component.scss'],
  standalone: false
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
  }

  onApply() {
    const payload: Record<string, any> = {};
    for (const field of this.fields) {
      if (field.type === 'dateRange' && field.rangeKeys) {
        const range = this.model[field.key];
        if (range && Array.isArray(range) && range.length === 2) {
          payload[field.rangeKeys.from] = range[0];
          payload[field.rangeKeys.to] = range[1];
        }
        continue;
      }
      if (field.type === 'rangeNumber' && field.numberRangeKeys) {
        const range = this.model[field.key];
        if (range && typeof range === 'object') {
          payload[field.numberRangeKeys.min] = range.min;
          payload[field.numberRangeKeys.max] = range.max;
        }
        continue;
      }
      payload[field.key] = this.model[field.key];
    }
    this.apply.emit({ filters: payload });
    this.popover?.hide();
  }

  onReset() {
    this.model = {};
    this.reset.emit();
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
}
