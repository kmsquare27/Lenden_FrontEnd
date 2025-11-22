/**
 * Configuration model for reusable data table component
 */

export interface DataTableConfig {
  /** Unique identifier for the table (used for state management) */
  tableId: string;

  /** Column configurations */
  columns: DataTableColumn[];

  /** Enable/disable features */
  features?: {
    /** Enable pagination (default: true) */
    pagination?: boolean;
    /** Enable global search (default: true) */
    globalSearch?: boolean;
    /** Enable row selection (default: false) */
    rowSelection?: boolean;
    /** Selection mode: 'single' | 'multiple' (default: 'multiple') */
    selectionMode?: 'single' | 'multiple';
    /** Enable clickable rows (default: false) */
    clickableRows?: boolean;
    /** Enable column reordering (default: true) */
    columnReorder?: boolean;
    /** Enable column resizing (default: true) */
    columnResize?: boolean;
    /** Enable column toggle (default: true) */
    columnToggle?: boolean;
    /** Enable state persistence (default: false) */
    statePersistence?: boolean;
    /** Enable export (default: true) */
    export?: boolean;
    /** Enable import (default: false) */
    import?: boolean;
    /** Enable create button (default: false) */
    create?: boolean;
    /** Show Filter button in toolbar (default: false) */
    filter?: boolean;
    /** Show applied filter chips below toolbar (default: true when filter is enabled) */
    showFilterChips?: boolean;
    /** Enable striped rows (default: true) */
    stripedRows?: boolean;
    /** Show grid lines (default: false) */
    gridLines?: boolean;
    /** Enable row hover (default: true) */
    rowHover?: boolean;
    /** Frozen state (default: false) */
    frozenActionColumn?: boolean;
    /** Align frozen column: 'left' | 'right' (default: 'left') */
    alignFrozenActionColumn?: 'left' | 'right';
  };

  /** Pagination configuration */
  pagination?: {
    /** Rows per page (default: 10) */
    rows?: number;
    /** Rows per page options (default: [10, 20, 30, 50, 100]) */
    rowsPerPageOptions?: number[];
    /** Show current page report (default: true) */
    showCurrentPageReport?: boolean;
    /** Current page report template */
    currentPageReportTemplate?: string;
    /** pagination without total and page number*/
    cursorPagination?: boolean;
  };

  /** Action buttons configuration */
  actions?: DataTableAction[];

  /** Toolbar button labels */
  labels?: {
    create?: string;
    export?: string;
    import?: string;
    filter?: string;
    search?: string;
  };

  /** Table styling */
  styling?: {
    /** Table wrapper height (default: 'calc(100vh - 250px)') */
    height?: string;
    /** Table size: 'small' | 'large' | null (default: null) */
    size?: 'small' | 'large' | null;
    /** Additional table classes */
    tableClass?: string;
    /** Additional wrapper classes */
    wrapperClass?: string;
    /** Responsive layout behavior for p-table */
    responsiveLayout?: 'scroll' | 'stack';
  };

  /** Card wrapper configuration */
  card?: {
    /** Enable card wrapper (default: false) */
    enabled?: boolean;
    /** Card title */
    title?: string;
    /** Card subtitle */
    subtitle?: string;
    /** Custom card header template name */
    headerTemplate?: string;
  };

  /** Data key field for row identification */
  dataKey?: string;

  /** Enable lazy loading */
  lazy?: boolean;

  /** Global filter fields */
  globalFilterFields?: string[];

  /** Empty message */
  emptyMessage?: string;

  /** Optional empty state configuration */
  emptyState?: {
    /** Icon class for the empty state (e.g., 'pi pi-inbox') */
    icon?: string;
    /** Title text for the empty state */
    title?: string;
    /** Description message under the title */
    message?: string;
  };
}

export interface DataTableColumn {
  /** Field name to bind data */
  field: string;

  /** Header label */
  header: string;

  /** Enable sorting (default: true) */
  sortable?: boolean;

  /** Enable filtering (default: true) */
  filterable?: boolean;

  /** Filter type: 'text' | 'numeric' | 'date' | 'boolean' | 'custom' */
  filterType?: 'text' | 'numeric' | 'date' | 'boolean' | 'custom';

  /** Filter match mode */
  filterMatchMode?: string;

  /** Show filter menu (default: false for basic filter, true for advanced) */
  showFilterMenu?: boolean;

  /** Column width (e.g., '200px', '20%') */
  width?: string;

  /** Minimum width */
  minWidth?: string;

  /** Enable column freezing */
  freezable?: boolean;

  /** Frozen state (default: false) */
  frozen?: boolean;

  /** Align frozen column: 'left' | 'right' (default: 'left') */
  alignFrozen?: 'left' | 'right';

  /** Header CSS classes (Tailwind supported) */
  headerClass?: string;

  /** Body cell CSS classes (Tailwind supported) */
  bodyClass?: string;

  /** Data type for formatting: 'text' | 'long-text' | 'number' | 'currency' | 'date' | 'boolean' | 'badge' | 'status' | 'custom' */
  dataType?: 'text' | 'long-text' | 'number' | 'currency' | 'date' | 'boolean' | 'badge' | 'status' | 'custom';

  /** Currency code for currency type (default: 'BDT') */
  currencyCode?: string;

  /** Date format for date type (default: 'MMM d, y') */
  dateFormat?: string;

  /** Time format for time or datetime display (default: 'h:mm a') */
  timeFormat?: string;

  /** Timezone for date-time display (default: 'Asia/Dhaka') */
  timezone?: string;

  /** Display mode override for date-related types: 'date-time' | 'date-only' | 'time-only' | 'elapsed' */
  dateDisplayMode?: 'date-time' | 'date-only' | 'time-only' | 'elapsed';

  /** Badge severity mapping for badge type */
  badgeSeverityMap?: { [key: string]: 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' };

  badgeIconMap?: { [key: string]: string };

  /** Badge rounded style (default: false) */
  badgeRounded?: boolean;

  /** Custom template reference name */
  templateRef?: string;

  /** Show/hide column (for column toggle) */
  visible?: boolean;

  /** Disable column toggle for this column */
  toggleDisabled?: boolean;

  /** Enable copy to clipboard for this column (default: false) */
  copyable?: boolean;

  /** Enable text truncation with tooltip (default: false) */
  truncate?: boolean;

  /** Max length before truncation (default: 30) */
  truncateLength?: number;

  /** Tooltip position when truncated: 'top' | 'bottom' | 'left' | 'right' (default: 'top') */
  tooltipPosition?: 'top' | 'bottom' | 'left' | 'right';

  /** Optional config for long-text (remarks) renderer */
  remarksButtonConfig?: {
    variant?: 'text' | 'outlined' | undefined;
    link?: boolean;
    severity?: 'secondary' | 'success' | 'info' | 'warn' | 'help' | 'danger' | 'contrast' | undefined;
    styleClass?: string;
  };
  remarksIcon?: string;
  remarksButtonLabel?: string;
  remarksShowEllipsis?: boolean;
  remarksThreshold?: number;
  remarksButtonClass?: string;
  remarksPanelClass?: string;
  remarksEmptyText?: string;
  remarksPopoverTitle?: string;

  /** Optional config for status renderer (dataType === 'status'). For boolean values, use 'true'/'false' string keys in map. */
  statusConfig?: {
    trueLabel?: string;
    falseLabel?: string;
    map?: Record<
      string | number,
      {
        label?: string;
        severity?: 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | 'primary' | 'help';
        icon?: string;
      }
    >;
    caseSensitive?: boolean;
    defaultSeverity?: 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | 'primary' | 'help';
    defaultIcon?: string;
    defaultLabel?: string;
  };
}

export interface DataTableAction {
  /** Action identifier */
  id: string;

  /** Action label/tooltip */
  label: string;

  /** Icon class (PrimeIcons or custom) */
  icon: string;

  /** Button severity */
  severity?: 'primary' | 'secondary' | 'success' | 'info' | 'warn' | 'danger' | 'help' | 'contrast';

  /** Button style variant */
  variant?: 'text' | 'outlined' | 'raised';

  /** Show action as text or icon button (default: icon) */
  showLabel?: boolean;

  /** Conditional visibility function */
  visible?: (rowData: any) => boolean;

  /** Conditional disabled state function */
  disabled?: (rowData: any) => boolean;

  /** Custom CSS classes */
  class?: string;
}

export interface DataTableLazyLoadEvent {
  first: number;
  rows: number;
  sortField?: string;
  sortOrder?: number;
  filters?: any;
  globalFilter?: any;
}

export interface DataTableEvent<T = any> {
  type:
    | 'create'
    | 'export'
    | 'import'
    | 'filter'
    | 'action'
    | 'rowClick'
    | 'rowSelect'
    | 'lazyLoad'
    | 'filterRemove'
    | 'clearFilters';
  action?: string;
  data?: T | T[];
  event?: any;
  filterKey?: string;
}
