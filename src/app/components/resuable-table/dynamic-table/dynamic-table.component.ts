// dynamic-table.component.ts
import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  TemplateRef,
  ViewChild,
  ContentChildren,
  QueryList,
  AfterContentInit,
} from '@angular/core';
import { Router } from '@angular/router';
import { LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import {
  TableConfig,
  TableColumn,
  TableFilter,
  TableEvents,
  FilterConfig,
} from '../table-config.interface';

import { DyanmicTableService } from '../dyanmic-table.service';
import { StatusUtils } from '../status.constants';

@Component({
  selector: 'app-dynamic-table',
  templateUrl: './dynamic-table.component.html',
  styleUrls: ['./dynamic-table.component.scss'],
})
export class DynamicTableComponent implements OnInit, AfterContentInit {
  // Input properties
  @Input() config: TableConfig = { columns: [] };
  @Input() data: any[] = [];
  @Input() totalRecords: number = 0;
  @Input() loading: boolean = false;
  @Input() filterModel: TableFilter = {};
  @Input() tableTitle: string = '';
  @Input() showFilter: boolean = true;
  @Input() customTemplates: { [key: string]: TemplateRef<any> } = {};

  // Output events
  @Output() onLazyLoad = new EventEmitter<any>();
  @Output() onFilter = new EventEmitter<TableFilter>();
  @Output() onExport = new EventEmitter<void>();
  @Output() onRowSelect = new EventEmitter<any>();
  @Output() onActionClick = new EventEmitter<{
    action: string;
    rowData: any;
  }>();

  @ViewChild('filterPanel') filterPanel!: OverlayPanel;

  // Content children for custom templates
  @ContentChildren(TemplateRef) templates!: QueryList<TemplateRef<any>>;

  // Component properties
  first: number = 0;
  rows: number = 10;

  constructor(
    private tableService: DynamicTableService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initializeTable();
  }

  gAfterContentInit(): void {
    // Process custom templates if provided
    this.processCustomTemplates();
  }

  private initializeTable(): void {
    // Set default pagination
    this.rows = this.config.pagination?.rows || 10;

    // Initialize filter model
    if (!this.filterModel.pageSize) {
      this.filterModel.pageSize = this.rows;
    }
    if (!this.filterModel.pageNumber) {
      this.filterModel.pageNumber = 0;
    }
  }

  private processCustomTemplates(): void {
    // Process any custom templates passed via content projection
    this.templates.forEach((template, index) => {
      const templateName = `custom_${index}`;
      this.customTemplates[templateName] = template;
    });
  }

  /**
   * Handle lazy loading events from p-table
   */
  handleLazyLoad(event: LazyLoadEvent): void {
    const queryParams = this.tableService.getPaginationQuery(
      event,
      this.filterModel
    );
    this.first = event.first || 0;
    this.rows = event.rows || 10;

    this.onLazyLoad.emit(queryParams);
  }

  applyFilter(): void {
    const hasValidFilters = this.hasValidFilters();
    if (hasValidFilters) {
      // Prepare filter data
      const preparedFilter = this.prepareFilterData();
      this.first = 0; // Reset to first page
      this.onFilter.emit(preparedFilter);

      if (this.filterPanel) {
        this.filterPanel.hide();
      }
    }
  }

  resetFilter(): void {
    // Reset all filter values
    if (this.config.filters) {
      this.config.filters.forEach((filter) => {
        this.filterModel[filter.field] = this.getDefaultFilterValue(
          filter.type
        );
      });
    }

    // Reset date range fields
    this.filterModel.fromDate = null;
    this.filterModel.toDate = null;

    // Reset pagination
    this.filterModel.pageNumber = 0;
    this.filterModel.pageSize = this.rows;

    this.first = 0;
    this.onFilter.emit(this.filterModel);

    if (this.filterPanel) {
      this.filterPanel.hide();
    }
  }

  /**
   * Check if there are valid filter values
   */
  private hasValidFilters(): boolean {
    if (!this.config.filters) return false;

    return (
      this.config.filters.some((filter) => {
        const value = this.filterModel[filter.field];

        switch (filter.type) {
          case 'text':
            return value && value.trim() !== '';
          case 'dropdown':
          case 'number':
            return value !== null && value !== undefined && value !== '';
          case 'boolean':
            return value === true || value === false;
          case 'date':
            return value !== null;
          case 'dateRange':
            return this.filterModel.fromDate && this.filterModel.toDate;
          default:
            return false;
        }
      }) ||
      (this.filterModel.fromDate && this.filterModel.toDate)
    );
  }

  /**
   * Prepare filter data for API call
   */
  private prepareFilterData(): TableFilter {
    const preparedFilter = { ...this.filterModel };

    // Format dates for API
    if (preparedFilter.fromDate) {
      preparedFilter.fromDate = this.tableService.formatDateForApi(
        preparedFilter.fromDate
      );
    }
    if (preparedFilter.toDate) {
      preparedFilter.toDate = this.tableService.formatDateForApi(
        preparedFilter.toDate
      );
    }

    // Remove empty values
    Object.keys(preparedFilter).forEach((key) => {
      const value = preparedFilter[key];
      if (value === '' || value === null || value === undefined) {
        delete preparedFilter[key];
      }
    });

    // Reset pagination
    preparedFilter.pageNumber = 0;
    preparedFilter.pageSize = preparedFilter.pageSize || this.rows;

    return preparedFilter;
  }

  private getDefaultFilterValue(type: string): any {
    switch (type) {
      case 'boolean':
        return false;
      case 'number':
        return null;
      case 'date':
      case 'dateRange':
        return null;
      default:
        return '';
    }
  }

  onFromDateChange(): void {
    if (this.filterModel.fromDate) {
      // Logic for updating min date for toDate calendar can be added here
    }
  }

  onToDateChange(): void {
    if (this.filterModel.toDate) {
      // Logic for updating max date for fromDate calendar can be added here
    }
  }

  xportData(): void {
    if (this.config.exportable && this.data.length > 0) {
      const filename = `${this.tableTitle || 'table-data'}_${
        new Date().toISOString().split('T')[0]
      }`;
      this.tableService.exportToCSV(this.data, filename, this.config.columns);
    }
    this.onExport.emit();
  }

  /**
   * Get field value from row data
   */
  getFieldValue(rowData: any, field: string): any {
    return this.tableService.getFieldValue(rowData, field);
  }

  /**
   * Get formatted value for display
   */
  getFormattedValue(value: any, column: TableColumn): any {
    if (value === null || value === undefined) {
      return '';
    }

    switch (column.type) {
      case 'status':
        return StatusUtils.getStatusLabel(
          column.statusType || 'general',
          value
        );
      case 'currency':
        return this.formatCurrency(value);
      case 'date':
        return this.formatDate(value);
      default:
        if (column.pipe) {
          // Use dynamic pipe if specified
          return value; // Will be handled by pipe in template
        }
        return value;
    }
  }

  /**
   * Get status CSS class
   */
  getStatusClass(value: any, column: TableColumn): string {
    if (column.type === 'status') {
      return StatusUtils.getStatusClass(column.statusType || 'general', value);
    }
    return '';
  }

  /**
   * Check if text should be truncated
   */
  shouldTruncate(text: string, column: TableColumn): boolean {
    return !!(
      column.truncateLength &&
      text &&
      text.length > column.truncateLength
    );
  }

  /**
   * Get truncated text
   */
  getTruncatedText(text: string, column: TableColumn): string {
    if (column.truncateLength) {
      return this.tableService.truncateText(text, column.truncateLength);
    }
    return text;
  }

  /**
   * Handle copy to clipboard
   */
  async copyToClipboard(text: string, event: Event): Promise<void> {
    event.stopPropagation();

    const success = await this.tableService.copyToClipboard(text);
    if (!success) {
      // Handle copy failure - could emit event or show message
      console.error('Failed to copy to clipboard');
    }
  }

  /**
   * Get copy button icon
   */
  getCopyButtonIcon(fieldValue: string): string {
    return this.tableService.getCopyButtonIcon(fieldValue);
  }

  /**
   * Get copy button tooltip
   */
  getCopyButtonTooltip(fieldValue: string): string {
    return this.tableService.getCopyButtonTooltip(fieldValue);
  }

  /**
   * Check if copying
   */
  isCopying(fieldValue: string): boolean {
    return this.tableService.isCopying(fieldValue);
  }

  /**
   * Handle action button click
   */
  handleActionClick(action: any, rowData: any): void {
    if (action.callback) {
      action.callback(rowData);
    }

    if (action.routerLink) {
      const link =
        typeof action.routerLink === 'function'
          ? action.routerLink(rowData)
          : action.routerLink;

      const extras: any = {};
      if (action.routerState) {
        extras.state = action.routerState(rowData);
      }

      this.router.navigate(link, extras);
    }

    this.onActionClick.emit({ action: action, rowData });
  }

  /**
   * Check if action is visible
   */
  isActionVisible(action: any, rowData: any): boolean {
    return action.visible ? action.visible(rowData) : true;
  }

  /**
   * Check if action is disabled
   */
  isActionDisabled(action: any, rowData: any): boolean {
    return action.disabled ? action.disabled(rowData) : false;
  }

  /**
   * Handle row selection
   */
  handleRowSelect(event: any): void {
    this.onRowSelect.emit(event.data);
  }

  /**
   * Download document
   */
  downloadDocument(doc: any, rowData?: any): void {
    this.tableService.downloadDocument(doc, rowData);
  }

  /**
   * Get column width style
   */
  getColumnStyle(column: TableColumn): any {
    const style: any = {};
    if (column.width) {
      style['width'] = column.width;
    }
    if (column.minWidth) {
      style['min-width'] = column.minWidth;
    }
    return style;
  }

  // Private helper methods
  private formatCurrency(value: any): string {
    if (typeof value === 'number') {
      return value.toFixed(4); // or use currency pipe
    }
    return value;
  }

  private formatDate(value: any): Date | null {
    if (!value) return null;
    return typeof value === 'string' ? new Date(value) : value;
  }
}
