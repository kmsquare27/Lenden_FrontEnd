import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnDestroy,
  TemplateRef,
  ContentChildren,
  QueryList,
  AfterContentInit,
  ViewChild,
} from '@angular/core';
import { LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { Observable, Subject, takeUntil } from 'rxjs';
import {
  TableConfig,
  TableFilter,
  TableResponse,
  FilterConfig,
  TableColumn,
} from '../table-config.interface';

@Component({
  selector: 'app-dynamic-table-component',
  templateUrl: './dynamic-table-component.component.html',
  styleUrls: ['./dynamic-table-component.component.scss'],
})
export class DynamicTableComponentComponent
  implements OnInit, OnDestroy, AfterContentInit
{
  @Input() config!: TableConfig;
  @Input() dataSource$!: (
    filter: TableFilter
  ) => Observable<TableResponse<any>>;
  @Input() loading = false;
  @Input() title = '';
  @Input() createRoute?: string[];
  @Input() showCreateButton = true;
  @Input() showFilterButton = true;

  @Output() rowSelect = new EventEmitter<any>();
  @Output() actionClick = new EventEmitter<{ action: string; rowData: any }>();

  @ContentChildren(TemplateRef) templates!: QueryList<TemplateRef<any>>;
  @ViewChild('filterPanel', { static: false }) filterPanel!: OverlayPanel;

  data: any[] = [];
  totalRecords = 0;
  currentFilter: TableFilter = {};
  filterConfigs: FilterConfig[] = [];
  customTemplates: { [key: string]: TemplateRef<any> } = {};

  private destroy$ = new Subject<void>();

  constructor() {}

  ngOnInit(): void {
    this.initializeFilter();
    this.generateFilterConfigs();
    this.loadData();
  }

  ngAfterContentInit(): void {
    this.processCustomTemplates();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeFilter(): void {
    this.currentFilter = {
      pageNumber: 0,
      pageSize: this.config.pagination?.rows || 10,
    };
  }

  private generateFilterConfigs(): void {
    this.filterConfigs = this.config.columns
      .filter((col) => col.filterable)
      .map((col) => ({
        field: col.field,
        type: col.filterType || 'text',
        label: col.header,
        options: col.filterOptions,
        placeholder: `Enter ${col.header}`,
      }));
  }

  private processCustomTemplates(): void {
    this.templates.forEach((template) => {
      // You can use a naming convention or directive to identify templates
      // For now, we'll assume the template has a data attribute or similar
      const templateName = (template as any).templateName;
      if (templateName) {
        this.customTemplates[templateName] = template;
      }
    });
  }

  loadData(event?: LazyLoadEvent): void {
    if (event) {
      this.currentFilter = {
        ...this.currentFilter,
        pageNumber: Math.floor((event.first || 0) / (event.rows || 10)),
        pageSize: event.rows || 10,
        sortField: event.sortField || undefined,
        sortOrder: event.sortOrder || undefined,
      };
    }

    this.loading = true;
    this.dataSource$(this.currentFilter)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.data = response.data;
          this.totalRecords = response.totalItems;
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading data:', error);
          this.loading = false;
        },
      });
  }

  onFilter(overlayPanel: OverlayPanel): void {
    this.currentFilter.pageNumber = 0;
    this.loadData();
    overlayPanel.hide();
  }

  onResetFilter(overlayPanel: OverlayPanel): void {
    this.currentFilter = {
      pageNumber: 0,
      pageSize: this.config.pagination?.rows || 10,
    };
    this.loadData();
    overlayPanel.hide();
  }

  onRowSelect(rowData: any): void {
    this.rowSelect.emit(rowData);
  }

  onActionClick(action: any, rowData: any): void {
    if (action.callback) {
      action.callback(rowData);
    }
    this.actionClick.emit({ action: action.tooltip, rowData });
  }

  getFieldValue(rowData: any, field: string): any {
    return field.split('.').reduce((obj, key) => obj?.[key], rowData);
  }

  isActionVisible(action: any, rowData: any): boolean {
    return action.visible ? action.visible(rowData) : true;
  }

  getCustomTemplate(templateName: string): TemplateRef<any> | null {
    return this.customTemplates[templateName] || null;
  }

  hasDateColumns(): boolean {
    return this.config.columns.some(
      (col) => col.type === 'date' && col.filterable
    );
  }

  formatValue(value: any, column: TableColumn): any {
    if (value === null || value === undefined) return '';

    switch (column.type) {
      case 'boolean':
        return value ? 'Yes' : 'No';
      case 'currency':
        return this.isInfinityLimit(value)
          ? 'Unlimited'
          : this.formatNumberWithFourDecimals(value);
      case 'date':
        return new Date(value);
      default:
        return value;
    }
  }

  private isInfinityLimit(value: any): boolean {
    return Number(value) === -1;
  }

  private formatNumberWithFourDecimals(value: any): string {
    return Number(value).toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 4,
    });
  }
}
