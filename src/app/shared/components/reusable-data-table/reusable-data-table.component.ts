import {
  Component,
  Input,
  Output,
  EventEmitter,
  ViewChild,
  OnInit,
  TemplateRef,
  ViewEncapsulation,
  ChangeDetectionStrategy,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { Table } from 'primeng/table';

import {
  DataTableConfig,
  DataTableColumn,
  DataTableAction,
  DataTableEvent,
  DataTableLazyLoadEvent,
} from '../../models/data-table-config.model';

@Component({
  selector: 'app-reusable-data-table',
  templateUrl: './reusable-data-table.component.html',
  styleUrls: ['./reusable-data-table.component.scss'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class ReusableDataTableComponent implements OnInit, OnChanges {
  @ViewChild('dt') table!: Table;

  /** Table configuration */
  @Input() config!: DataTableConfig;

  /** Table data */
  @Input() data: any[] = [];

  /** Total records (for lazy loading) */
  @Input() totalRecords: number = 0;

  /** Loading state */
  @Input() loading: boolean = false;

  /** Selected rows */
  @Input() selection: any[] | any = [];
  @Output() selectionChange = new EventEmitter<any[] | any>();

  /** Custom templates for columns (passed from parent) */
  @Input() customTemplates: { [key: string]: TemplateRef<any> } = {};

  /** Event emitter for all table events */
  @Output() tableEvent = new EventEmitter<DataTableEvent>();
  /** Active filters derived internally from table filters & global search */
  activeFilters: { key: string; label: string; value: any }[] = [];
  /** Backwards-compatible external filters input (optional). If provided, overrides internal chips. */
  @Input() appliedFilters?: { key: string; label?: string; value: any }[];
  /** Raw filters object (key:value) provided by feature/query model; enables automatic chip derivation */
  @Input() rawFilters?: Record<string, any>;
  /** Field meta (AdvancedFilterField-like) to help derive labels, option labels, and range/date semantics */
  @Input() filterFields?: Array<{
    key: string;
    label?: string;
    type?: string;
    options?: Array<{ label: string; value: any }>;
    optionLabel?: string;
    optionValue?: string;
    rangeKeys?: { from: string; to: string };
    numberRangeKeys?: { min: string; max: string };
  }> = [];

  // Internal state
  visibleColumns: DataTableColumn[] = [];
  allColumns: DataTableColumn[] = [];
  selectedColumns: DataTableColumn[] = []; // For column toggle multiselect
  globalFilterValue: string = '';
  first: number = 0;

  // Memoized computed values
  private _badgeSeverityCache = new Map<string, string>();
  private _badgeIconCache = new Map<string, string | undefined>();
  private _formattedValueCache = new Map<string, any>();

  /**
   * Clear all memoization caches
   */
  private clearCaches(): void {
    this._badgeSeverityCache.clear();
    this._badgeIconCache.clear();
    this._formattedValueCache.clear();
  }

  // (filter chip helpers injected later after core table methods)

  // Default configuration values
  private defaultConfig: Partial<DataTableConfig> = {
    features: {
      pagination: true,
      globalSearch: false,
      rowSelection: false,
      selectionMode: 'multiple',
      clickableRows: false,
      columnReorder: false,
      columnResize: false,
      columnToggle: false,
      statePersistence: false,
      export: false,
      import: false,
      filter: false,
      showFilterChips: true,
      create: false,
      stripedRows: false,
      gridLines: false,
      rowHover: true,
    },
    pagination: {
      rows: 10,
      rowsPerPageOptions: [10, 20, 50, 100],
      showCurrentPageReport: true,
      cursorPagination: false,
      currentPageReportTemplate: 'Showing {first} to {last} of {totalRecords} entries',
    },
    labels: {
      create: 'Create',
      export: 'Export',
      import: 'Import',
      filter: 'Filter',
      search: 'Search...',
    },
    styling: {
      height: 'h-[calc(100vh-100px)]',
      size: null,
      tableClass: '"md:h-[calc(100vh-125px)] h-[calc(100vh-100px)]',
      wrapperClass: '',
      responsiveLayout: 'scroll',
    },
    dataKey: 'id',
    emptyMessage: 'No records found.',
  };

  ngOnInit(): void {
    this.initializeConfiguration();
    this.initializeColumns();
  }

  /** Whether table has any data rows */
  get isEmptyState(): boolean {
    if (this.loading) return false; // keep headers during loading
    return (!this.data || this.data.length === 0) && (!this.config.lazy || this.totalRecords === 0);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data'] && !this.loading) {
      this.refreshActiveFilters();
    }
    if (changes['rawFilters'] || changes['filterFields']) {
      this.buildExternalFiltersFromRaw();
    }
    // Trigger view update when appliedFilters input changes
    if (changes['appliedFilters']) {
      // The displayFilters getter will automatically reflect the new value
      // This ensures OnPush change detection picks up the change
    }
  }

  /** Calculate colspan for empty message row */
  get emptyColspan(): number {
    return (
      this.visibleColumns.length + (this.config.features?.rowSelection ? 1 : 0) + (this.config.actions?.length || 0)
    );
  }

  /** Get table selection mode */
  get selectionMode(): 'single' | 'multiple' | undefined {
    if (!this.config.features?.rowSelection) {
      return undefined;
    }
    return this.config.features?.selectionMode || 'multiple';
  }

  /** Check if multiple selection is enabled */
  get isMultipleSelection(): boolean {
    return this.selectionMode === 'multiple';
  }

  /** Check if single selection is enabled */
  get isSingleSelection(): boolean {
    return this.selectionMode === 'single';
  }

  /** Get cursor style for rows */
  get rowCursor(): string {
    return this.config.features?.clickableRows ? 'pointer' : 'default';
  }

  /** Check if any filter row should be displayed */
  get hasFilterRow(): boolean {
    return this.visibleColumns.some((col: DataTableColumn) => col.filterable && !col.showFilterMenu);
  }

  /** Check if pagination should be shown */
  get showPagination(): boolean {
    return !!(this.config.features?.pagination && !this.isEmptyState);
  }

  /**
   * Merge user config with defaults
   */
  private initializeConfiguration(): void {
    this.config = {
      ...this.defaultConfig,
      ...this.config,
      features: { ...this.defaultConfig.features, ...this.config.features },
      pagination: { ...this.defaultConfig.pagination, ...this.config.pagination },
      labels: { ...this.defaultConfig.labels, ...this.config.labels },
      styling: { ...this.defaultConfig.styling, ...this.config.styling },
    };

    // Set global filter fields if not provided
    if (!this.config.globalFilterFields) {
      this.config.globalFilterFields = this.config.columns
        .filter((col) => col.filterable !== false)
        .map((col) => col.field);
    }
  }

  /**
   * Initialize columns with default values
   */
  private initializeColumns(): void {
    // Columns initialization

    this.allColumns = this.config.columns.map((col) => ({
      sortable: false,
      filterable: false,
      filterType: 'text',
      showFilterMenu: false,
      freezable: true,
      frozen: false,
      alignFrozen: 'left',
      dataType: 'text',
      visible: true,
      toggleDisabled: false,
      remarksIcon: 'pi pi-info-circle',
      ...col,
    }));

    this.updateVisibleColumns();
    // Initialize selectedColumns for toggle
    this.selectedColumns = this.allColumns.filter((col) => col.visible == false);
    this.visibleColumns = [...this.selectedColumns];
  }

  /**
   * Update visible columns based on toggle state
   */
  updateVisibleColumns(): void {
    // Update visible property based on selectedColumns
    this.allColumns.forEach((col) => {
      col.visible = this.selectedColumns.includes(col);
    });

    // Update visibleColumns array - ensure it's a new reference for change detection
    this.visibleColumns = [...this.selectedColumns];
  }

  /**
   * Handle global search
   */
  onGlobalFilter(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.globalFilterValue = value;
    this.table?.filterGlobal(value, 'contains');
    // Note: pagination reset is handled automatically in onLazyLoad
  }

  /**
   * Clear all filters
   */
  clearFilters(): void {
    this.globalFilterValue = '';
    this.table?.clear();
  }

  /**
   * Reset pagination to first page
   * Call this when applying filters to avoid staying on page 2+ with no results
   */
  resetPagination(): void {
    this.first = 0;
    if (this.table) {
      this.table.first = 0;
    }
  }

  /**
   * Handle lazy load event
   */
  onLazyLoad(event: any): void {
    // Clear caches on data reload
    this.clearCaches();

    // Detect if this is a filter operation (has filters or globalFilter)
    const hasFilters = event.filters && Object.keys(event.filters).length > 0;
    const hasGlobalFilter = event.globalFilter && event.globalFilter.length > 0;
    const isFilterOperation = hasFilters || hasGlobalFilter;

    // Auto-reset pagination when filtering from a non-first page
    // This prevents the edge case of staying on page 2+ with no results after filtering
    if (isFilterOperation && event.first > 0) {
      event.first = 0;
      this.first = 0;
      if (this.table) {
        this.table.first = 0;
      }
    }

    const lazyEvent: DataTableLazyLoadEvent = {
      first: event.first,
      rows: event.rows,
      sortField: event.sortField,
      sortOrder: event.sortOrder,
      filters: event.filters,
      globalFilter: event.globalFilter,
    };

    // Emit event upward
    this.tableEvent.emit({ type: 'lazyLoad', event: lazyEvent });
    // Build active filters from event (data update will re-run refreshActiveFilters)
    this.buildActiveFiltersFromLazyEvent(lazyEvent);
  }

  /**
   * Handle create button click
   */
  onCreate(): void {
    this.tableEvent.emit({
      type: 'create',
    });
  }

  /** TrackBy for filter chips */
  trackByFilterKey(index: number, item: { key: string }): string {
    return item.key;
  }

  /** Format filter chip label */
  formatFilter(filter: { key: string; label: string; value: any }): string {
    const keyLabel = filter.label || filter.key;
    let value = filter.value;
    if (Array.isArray(value)) {
      value = value.join(', ');
    } else if (value instanceof Date) {
      value = value.toLocaleDateString();
    } else if (typeof value === 'object' && value !== null) {
      if ('label' in value) {
        value = (value as any).label;
      } else if ('name' in value) {
        value = (value as any).name;
      } else {
        value = JSON.stringify(value);
      }
    }
    return `${keyLabel}: ${value}`;
  }

  /** Filters to render (prefer external if supplied) */
  get displayFilters(): { key: string; label: string; value: any }[] {
    // 1. Explicit appliedFilters takes precedence (legacy mode)
    if (this.appliedFilters && this.appliedFilters.length) {
      return this.appliedFilters.map((f) => ({ key: f.key, label: f.label || f.key, value: f.value }));
    }
    // 2. Derived from rawFilters if provided
    if (this._derivedExternalFilters.length) {
      return this._derivedExternalFilters;
    }
    // 3. Fallback to internal table filters
    return this.activeFilters;
  }

  /** Determine if filter chips should be shown */
  get shouldShowFilterChips(): boolean {
    // If showFilterChips is explicitly set, use that value
    if (this.config.features?.showFilterChips !== undefined) {
      return this.config.features.showFilterChips;
    }
    // Default: show chips when filter feature is enabled
    return this.config.features?.filter === true;
  }

  // Internal derived filters from rawFilters/filterFields
  private _derivedExternalFilters: { key: string; label: string; value: any }[] = [];

  /** Build derived external filters from rawFilters + filterFields meta */
  private buildExternalFiltersFromRaw(): void {
    this._derivedExternalFilters = [];
    if (!this.rawFilters) return;

    const raw = this.rawFilters;
    const fieldMap = new Map<string, any>();
    (this.filterFields || []).forEach((f) => fieldMap.set(f.key, f));

    // Helper to push a chip
    const pushChip = (key: string, label: string, value: any) => {
      if (value === null || value === undefined) return;
      if (typeof value === 'string' && value.trim() === '') return;
      if (Array.isArray(value) && value.length === 0) return;
      this._derivedExternalFilters.push({ key, label, value });
    };

    // First handle range combinations so they collapse into one chip
    (this.filterFields || []).forEach((f) => {
      // Date range (rangeKeys)
      if (f.rangeKeys && raw[f.rangeKeys.from] && raw[f.rangeKeys.to]) {
        pushChip(f.rangeKeys.from, f.label || f.key, `${raw[f.rangeKeys.from]} → ${raw[f.rangeKeys.to]}`);
      }
      // Number range
      if (f.numberRangeKeys && (raw[f.numberRangeKeys.min] !== undefined || raw[f.numberRangeKeys.max] !== undefined)) {
        const minVal = raw[f.numberRangeKeys.min];
        const maxVal = raw[f.numberRangeKeys.max];
        if (minVal !== undefined || maxVal !== undefined) {
          const display = `${minVal !== undefined ? minVal : '–'} → ${maxVal !== undefined ? maxVal : '–'}`;
          pushChip(f.numberRangeKeys.min, f.label || f.key, display);
        }
      }
    });

    // Handle simple keys (skip those already represented by range chips)
    Object.keys(raw).forEach((key) => {
      const value = raw[key];
      // Skip if part of a handled range (from/to or min/max that were combined)
      const isPartOfHandledRange = (this.filterFields || []).some((f) => {
        return (
          (f.rangeKeys &&
            (key === f.rangeKeys.from || key === f.rangeKeys.to) &&
            raw[f.rangeKeys.from] &&
            raw[f.rangeKeys.to]) ||
          (f.numberRangeKeys &&
            (key === f.numberRangeKeys.min || key === f.numberRangeKeys.max) &&
            (raw[f.numberRangeKeys.min] !== undefined || raw[f.numberRangeKeys.max] !== undefined))
        );
      });
      if (isPartOfHandledRange) return;

      const meta = fieldMap.get(key);
      const label = meta?.label || key;

      // Map select/multiselect values to labels if options provided
      if (meta?.options && (meta.type === 'select' || meta.type === 'multiselect')) {
        if (Array.isArray(value)) {
          const mapped = value
            .map((v) => meta.options.find((o: any) => o.value === v)?.label || v)
            .filter((v) => v !== undefined && v !== null);
          if (mapped.length) pushChip(key, label, mapped.join(', '));
        } else {
          const opt = meta.options.find((o: any) => o.value === value);
          pushChip(key, label, opt?.label || value);
        }
      } else {
        pushChip(key, label, value);
      }
    });
  }

  /** Remove a single filter */
  onRemoveFilter(key: string): void {
    // Emit event to parent to handle filter removal from appliedFilters
    this.tableEvent.emit({
      type: 'filterRemove',
      filterKey: key,
    });

    if (key === 'Global') {
      this.globalFilterValue = '';
      this.table?.filterGlobal('', 'contains');
    } else {
      const filters = (this.table as any)?.filters;
      if (filters && filters[key]) delete filters[key];
      const remaining = { ...filters };
      this.table?.clear();
      Object.keys(remaining).forEach((fKey) => {
        const raw = remaining[fKey];
        if (!raw) return;
        const val = Array.isArray(raw) ? raw[0]?.value : raw.value;
        if (val !== undefined && val !== null && val !== '') this.table?.filter(val, fKey, 'contains');
      });
      if (this.globalFilterValue) this.table?.filterGlobal(this.globalFilterValue, 'contains');
    }
    this.refreshActiveFilters();
    // Note: pagination reset is handled automatically in onLazyLoad
  }

  /** Clear all filters */
  onClearAllFilters(): void {
    // Emit event to parent to handle clearing appliedFilters
    this.tableEvent.emit({
      type: 'clearFilters',
    });

    this.globalFilterValue = '';
    this.table?.clear();
    this.activeFilters = [];
    // Reset pagination
    this.resetPagination();
  }

  /** Build active filters list from lazy load event */
  private buildActiveFiltersFromLazyEvent(lazyEvent: DataTableLazyLoadEvent): void {
    this.activeFilters = [];
    const filters = lazyEvent.filters || {};
    Object.keys(filters).forEach((field) => {
      const raw = filters[field];
      if (!raw) return;
      const val = Array.isArray(raw) ? raw[0]?.value : raw.value;
      if (val !== undefined && val !== null && val !== '') {
        const colDef = this.allColumns.find((c) => c.field === field);
        this.activeFilters.push({ key: field, label: colDef?.header || field, value: val });
      }
    });
    if (lazyEvent.globalFilter) {
      this.activeFilters.push({ key: 'Global', label: 'Global', value: lazyEvent.globalFilter });
    }
  }

  /** Refresh active filters from current table state */
  private refreshActiveFilters(): void {
    if (!this.table) return;
    const filters = (this.table as any).filters || {};
    this.activeFilters = [];
    Object.keys(filters).forEach((field) => {
      const raw = filters[field];
      if (!raw) return;
      const val = Array.isArray(raw) ? raw[0]?.value : raw.value;
      if (val !== undefined && val !== null && val !== '') {
        const colDef = this.allColumns.find((c) => c.field === field);
        this.activeFilters.push({ key: field, label: colDef?.header || field, value: val });
      }
    });
    if (this.globalFilterValue) {
      this.activeFilters.push({ key: 'Global', label: 'Global', value: this.globalFilterValue });
    }
  }

  /**
   * Handle export button click
   */
  onExport(event?: any): void {
    this.tableEvent.emit({
      type: 'export',
      event,
    });
  }

  /**
   * Handle filter button click
   */
  onFilter(event?: any): void {
    this.tableEvent.emit({
      type: 'filter',
      event,
    });
  }

  /**
   * Handle import button click
   */
  onImport(): void {
    this.tableEvent.emit({
      type: 'import',
    });
  }

  /**
   * Handle action button click
   */
  onAction(action: DataTableAction, rowData: any): void {
    this.tableEvent.emit({
      type: 'action',
      action: action.id,
      data: rowData,
    });
  }

  /**
   * Handle row click
   */
  onRowClick(rowData: any): void {
    if (this.config.features?.clickableRows) {
      this.tableEvent.emit({
        type: 'rowClick',
        data: rowData,
      });
    }
  }

  /**
   * Handle selection change
   */
  onSelectionChange(value: any): void {
    this.selection = value;
    this.selectionChange.emit(value);
    this.tableEvent.emit({
      type: 'rowSelect',
      data: value,
    });
  }

  /**
   * Check if action should be visible
   */
  isActionVisible(action: DataTableAction, rowData: any): boolean {
    if (action.visible) {
      return action.visible(rowData);
    }
    return true;
  }

  /**
   * Check if action should be disabled
   */
  isActionDisabled(action: DataTableAction, rowData: any): boolean {
    if (action.disabled) {
      return action.disabled(rowData);
    }
    return false;
  }

  /**
   * Get formatted cell value based on data type with memoization
   */
  getFormattedValue(rowData: any, column: DataTableColumn): any {
    const value = rowData[column.field];

    if (value === null || value === undefined) {
      return '-';
    }

    // For cacheable values (primitives with dataType formatting)
    if (column.dataType && (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean')) {
      const cacheKey = `${column.field}_${value}_${column.dataType}`;

      // Check cache first
      if (this._formattedValueCache.has(cacheKey)) {
        return this._formattedValueCache.get(cacheKey);
      }

      // Compute formatted value
      let formattedValue: any;
      switch (column.dataType) {
        case 'currency':
          formattedValue = typeof value === 'number' ? this.formatCurrency(value, column.currencyCode || 'BDT') : value;
          break;
        case 'date':
          formattedValue = this.formatDate(value as string | Date, column.dateFormat || 'MMM d, y');
          break;
        case 'boolean':
          formattedValue = value ? 'Yes' : 'No';
          break;
        case 'number':
          formattedValue = typeof value === 'number' ? this.formatNumber(value) : value;
          break;
        default:
          formattedValue = value;
      }

      // Cache and return
      this._formattedValueCache.set(cacheKey, formattedValue);
      return formattedValue;
    }

    // For non-cacheable values, compute directly
    switch (column.dataType) {
      case 'currency':
        return typeof value === 'number' ? this.formatCurrency(value, column.currencyCode || 'BDT') : value;
      case 'date':
        return this.formatDate(value as string | Date, column.dateFormat || 'MMM d, y');
      case 'boolean':
        return value ? 'Yes' : 'No';
      case 'number':
        return typeof value === 'number' ? this.formatNumber(value) : value;
      default:
        return value;
    }
  }

  /**
   * Get badge severity for badge type columns with memoization
   */
  getBadgeSeverity(rowData: any, column: DataTableColumn): string {
    const value = rowData[column.field];

    if (!column.badgeSeverityMap) {
      return 'secondary';
    }

    const cacheKey = `${column.field}_${value}_severity`;

    // Check cache first
    if (this._badgeSeverityCache.has(cacheKey)) {
      return this._badgeSeverityCache.get(cacheKey)!;
    }

    // Compute and cache
    const severity = column.badgeSeverityMap[value] || 'secondary';
    this._badgeSeverityCache.set(cacheKey, severity);

    return severity;
  }

  /**
   * Get badge icon for badge type columns with memoization
   */
  getBadgeIcon(rowData: any, col: DataTableColumn): string | undefined {
    if (!col.badgeIconMap) {
      return undefined;
    }

    const value = rowData[col.field];
    const cacheKey = `${col.field}_${value}_icon`;

    // Check cache first
    if (this._badgeIconCache.has(cacheKey)) {
      return this._badgeIconCache.get(cacheKey);
    }

    // Compute and cache
    const icon = col.badgeIconMap[value];
    this._badgeIconCache.set(cacheKey, icon);

    return icon;
  }

  /**
   * Format currency value
   */
  private formatCurrency(value: number, currency: string): string {
    const symbol = currency === 'BDT' ? '৳' : currency === 'USD' ? '$' : currency;
    return `${symbol} ${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  /**
   * Format date value
   */
  private formatDate(value: string | Date, format: string): string {
    // Simple date formatting - in production, use a proper date library
    const date = new Date(value);
    if (isNaN(date.getTime())) return value.toString();

    // Basic format support
    if (format === 'MMM d, y') {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } else if (format === 'MM/dd/yyyy') {
      return date.toLocaleDateString('en-US');
    } else if (format === 'yyyy-MM-dd') {
      return date.toISOString().split('T')[0];
    }

    return date.toLocaleDateString();
  }

  /**
   * Format number value
   */
  private formatNumber(value: number): string {
    return value.toLocaleString('en-US');
  }

  /**
   * Toggle column frozen state
   */
  toggleColumnFreeze(column: DataTableColumn, event?: Event): void {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
    }

    column.frozen = !column.frozen;

    // // Update frozen and scrollable column arrays
    // this.frozenColumns = this.visibleColumns.filter(col => col.frozen);
    // this.scrollableColumns = this.visibleColumns.filter(col => !col.frozen);

    // // Force table re-render by updating the visible columns reference
    // this.visibleColumns = [...this.visibleColumns];

    // // Also update the selectedColumns to maintain consistency
    // this.selectedColumns = [...this.selectedColumns];
  }

  /**
   * Get custom template for column
   */
  getCustomTemplate(column: DataTableColumn): TemplateRef<any> | null {
    if (column.templateRef && this.customTemplates[column.templateRef]) {
      return this.customTemplates[column.templateRef];
    }
    return null;
  }

  /**
   * Check if column has custom template
   */
  hasCustomTemplate(column: DataTableColumn): boolean {
    return !!(column.templateRef && this.customTemplates[column.templateRef]);
  }

  /**
   * Get table wrapper height
   */
  getTableHeight(): string {
    return this.config.styling?.height || 'calc(100vh - 250px)';
  }

  /**
   * Get row cursor style
   */
  getRowCursor(): string {
    return this.config.features?.clickableRows ? 'pointer' : 'default';
  }

  /**
   * Get selection mode for checkbox
   * @deprecated Use selectionMode getter instead
   */
  getSelectionMode(): 'single' | 'multiple' | undefined {
    return this.selectionMode;
  }

  /**
   * TrackBy function for data rows - improves performance by tracking row identity
   */
  trackByDataKey(index: number, item: any): any {
    return this.config.dataKey ? item[this.config.dataKey] : index;
  }

  /**
   * TrackBy function for columns - prevents unnecessary column re-renders
   */
  trackByColumnField(index: number, column: DataTableColumn): string {
    return column.field;
  }

  /**
   * TrackBy function for actions - prevents unnecessary action button re-renders
   */
  trackByActionId(index: number, action: DataTableAction): string {
    return action.id;
  }

  /**
   * TrackBy function for skeleton rows during loading
   */
  trackByIndex(index: number): number {
    return index;
  }
}
