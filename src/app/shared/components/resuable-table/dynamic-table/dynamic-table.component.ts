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
  HeaderButton,
} from '../table-config.interface';

import { DyanmicTableService } from '../dyanmic-table.service';
import { StatusUtils } from '../status.constants';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { TableLazyLoadEvent } from 'primeng/table';

@Component({
  selector: 'app-dynamic-table',
  templateUrl: './dynamic-table.component.html',
  styleUrls: ['./dynamic-table.component.scss'],
  standalone: false,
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
  @Output() onHeaderButtonClick = new EventEmitter<{
    buttonType: string;
    button: HeaderButton;
  }>(); // New event for header button clicks

  @ViewChild('filterPanel') filterPanel!: OverlayPanel;

  @ContentChildren(TemplateRef) templates!: QueryList<TemplateRef<any>>;

  first: number = 0;
  rows: number = ITEMS_PER_PAGE;
  maxDate: Date = new Date();

  // Default button configurations
  private defaultButtonStyles = {
    create: {
      backgroundColor: '#28a745',
      borderColor: '#28a745',
      textColor: '#ffffff',
      styleClass: 'btn btn-success',
    },
    export: {
      backgroundColor: 'transparent',
      borderColor: '#28a745',
      textColor: '#28a745',
      styleClass: 'btn btn-outline-success',
    },
    filter: {
      backgroundColor: 'transparent',
      borderColor: '#007bff',
      textColor: '#007bff',
      styleClass: 'btn btn-outline-primary',
    },
  };

  constructor(
    private tableService: DyanmicTableService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initializeTable();
  }

  ngAfterContentInit(): void {
    this.processCustomTemplates();
  }

  // Add the missing hasDateRangeFilter method
  hasDateRangeFilter(): boolean {
    return this.config.filters?.some((f) => f.type === 'dateRange') || false;
  }

  trackByColumn(index: number, column: TableColumn): any {
    return column.field;
  }

  // New method to get visible header buttons
  getVisibleHeaderButtons(): HeaderButton[] {
    if (!this.config.headerButtons) {
      return [];
    }
    return this.config.headerButtons.filter(
      (button) => button.visible !== false
    );
  }

  // New method to get default button class
  getDefaultButtonClass(buttonType: 'create' | 'export' | 'filter'): string {
    return this.defaultButtonStyles[buttonType].styleClass;
  }

  // New method to handle header button clicks
  handleHeaderButtonClick(button: HeaderButton): void {
    // Handle built-in button logic
    switch (button.type) {
      case 'export':
        this.exportData();
        break;
      case 'filter':
        // Filter button logic is handled in template
        break;
      case 'create':
        // Handle create button
        if (button.callback) {
          button.callback();
        }
        if (button.routerLink) {
          const link =
            typeof button.routerLink === 'function'
              ? button.routerLink()
              : button.routerLink;
          this.router.navigate(link);
        }
        break;
    }

    // Emit event for parent component
    this.onHeaderButtonClick.emit({
      buttonType: button.type,
      button: button,
    });
  }

  private initializeTable(): void {
    this.rows = this.config.pagination?.rows || ITEMS_PER_PAGE;

    if (!this.filterModel.pageSize) {
      this.filterModel.pageSize = this.rows;
    }
    if (!this.filterModel.pageNumber) {
      this.filterModel.pageNumber = 0;
    }
  }

  private processCustomTemplates(): void {
    this.templates.forEach((template, index) => {
      const templateName = `custom_${index}`;
      this.customTemplates[templateName] = template;
    });
  }

  handleLazyLoad(event: TableLazyLoadEvent): void {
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
      const preparedFilter = this.prepareFilterData();
      this.first = 0;
      this.onFilter.emit(preparedFilter);

      if (this.filterPanel) {
        this.filterPanel.hide();
      }
    }
  }

  resetFilter(): void {
    if (this.config.filters) {
      this.config.filters.forEach((filter) => {
        this.filterModel[filter.field] = this.getDefaultFilterValue(
          filter.type
        );
      });
    }

    this.filterModel.fromDate = '';
    this.filterModel.toDate = '';
    this.filterModel.pageNumber = 0;
    this.filterModel.pageSize = this.rows;

    this.first = 0;
    this.onFilter.emit(this.filterModel);

    if (this.filterPanel) {
      this.filterPanel.hide();
    }
  }

  private hasValidFilters(): boolean {
    if (!this.config.filters) return false;

    const hasFilterValues = this.config.filters.some((filter) => {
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
    });

    const hasDateRange = !!(
      this.filterModel.fromDate && this.filterModel.toDate
    );

    return hasFilterValues || hasDateRange;
  }

  private prepareFilterData(): TableFilter {
    const preparedFilter = { ...this.filterModel };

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

    Object.keys(preparedFilter).forEach((key) => {
      const value = preparedFilter[key];
      if (value === '' || value === null || value === undefined) {
        delete preparedFilter[key];
      }
    });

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

  exportData(): void {
    if (this.config.exportable && this.data.length > 0) {
      const filename = `${this.tableTitle || 'table-data'}_${
        new Date().toISOString().split('T')[0]
      }`;
      this.tableService.exportToCSV(this.data, filename, this.config.columns);
    }
    this.onExport.emit();
  }

  getFieldValue(rowData: any, field: string): any {
    return this.tableService.getFieldValue(rowData, field);
  }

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
          return value;
        }
        return value;
    }
  }

  getStatusClass(value: any, column: TableColumn): string {
    if (column.type === 'status') {
      return StatusUtils.getStatusClass(column.statusType || 'general', value);
    }
    return '';
  }

  shouldTruncate(text: string, column: TableColumn): boolean {
    return !!(
      column.truncateLength &&
      text &&
      text.length > column.truncateLength
    );
  }

  getTruncatedText(text: string, column: TableColumn): string {
    if (column.truncateLength) {
      return this.tableService.truncateText(text, column.truncateLength);
    }
    return text;
  }

  async copyToClipboard(text: string, event: Event): Promise<void> {
    event.stopPropagation();

    const success = await this.tableService.copyToClipboard(text);
    if (!success) {
      console.error('Failed to copy to clipboard');
    }
  }

  getCopyButtonIcon(fieldValue: string): string {
    return this.tableService.getCopyButtonIcon(fieldValue);
  }

  getCopyButtonTooltip(fieldValue: string): string {
    return this.tableService.getCopyButtonTooltip(fieldValue);
  }

  isCopying(fieldValue: string): boolean {
    return this.tableService.isCopying(fieldValue);
  }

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

  isActionVisible(action: any, rowData: any): boolean {
    return action.visible ? action.visible(rowData) : true;
  }

  isActionDisabled(action: any, rowData: any): boolean {
    return action.disabled ? action.disabled(rowData) : false;
  }

  handleRowSelect(event: any): void {
    this.onRowSelect.emit(event.data);
  }

  downloadDocument(doc: any, rowData?: any): void {
    this.tableService.downloadDocument(doc, rowData);
  }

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

  private formatCurrency(value: any): string {
    if (typeof value === 'number') {
      return value.toFixed(4);
    }
    return value;
  }

  formatDate(value: any): Date | null {
    if (!value) return null;
    return typeof value === 'string' ? new Date(value) : value;
  }
}
