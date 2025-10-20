export interface HeaderButton {
  type: 'create' | 'export' | 'filter';
  label?: string;
  icon?: string;
  visible?: boolean;
  backgroundColor?: string;
  borderColor?: string;
  textColor?: string;
  styleClass?: string;
  callback?: () => void;
  routerLink?: string[] | (() => string[]);
}
export interface TableColumn {
  field: string;
  header: string;
  type:
    | 'text'
    | 'number'
    | 'date'
    | 'boolean'
    | 'currency'
    | 'status'
    | 'custom'
    | 'actions';
  sortable?: boolean;
  filterable?: boolean;
  filterType?:
    | 'text'
    | 'dropdown'
    | 'date'
    | 'number'
    | 'boolean'
    | 'dateRange';
  filterOptions?: { label: string; value: any }[];
  customTemplate?: string;
  width?: string;
  minWidth?: string;
  pipe?: string; // For formatting (date, currency, etc.)
  pipeArgs?: any[];
  truncateLength?: number; // For text truncation with tooltip
  copyable?: boolean; // Enable copy to clipboard functionality
  statusType?: 'emoney' | 'kyc' | 'general'; // For status column styling
}

export interface TableConfig {
  columns: TableColumn[];
  actions?: TableAction[];
  pagination?: {
    rows: number;
    rowsPerPageOptions: number[];
  };
  lazy?: boolean;
  exportable?: boolean;
  selectable?: boolean;
  scrollable?: boolean;
  scrollHeight?: string;
  showCurrentPageReport?: boolean;
  filters?: FilterConfig[];
  tableStyle?: { [key: string]: string };
  headerButtons?: HeaderButton[];
}

export interface TableAction {
  icon: string;
  tooltip: string;
  styleClass?: string;
  routerLink?: string[] | ((rowData: any) => string[]);
  routerState?: (rowData: any) => any;
  callback?: (rowData: any) => void;
  visible?: (rowData: any) => boolean;
  disabled?: (rowData: any) => boolean;
}

export interface FilterConfig {
  field: string;
  type: 'text' | 'dropdown' | 'date' | 'number' | 'boolean' | 'dateRange';
  label: string;
  options?: { label: string; value: any }[];
  placeholder?: string;
  gridClass?: string; // CSS grid classes
  required?: boolean;
}

export interface TableFilter {
  [key: string]: any;
  pageNumber?: number;
  pageSize?: number;
  sortField?: string;
  sortOrder?: number;
  fromDate?: string | Date;
  toDate?: string | Date;
}

export interface TableResponse<T> {
  data: T[];
  totalItems: number;
  currentPage: number;
  pageSize: number;
}

// Enums for status management
export enum EmoneyStatus {
  PENDING = 1,
  APPROVED = 2,
  REJECTED = 3,
  PROCESSING = 4,
  FAILED = 5,
  COMPLETED = 6,
}

export enum KycStatus {
  SUBMITTED = 1,
  UNDER_REVIEW = 2,
  APPROVED = 3,
  REJECTED = 4,
  RESUBMISSION_REQUIRED = 5,
}

export enum GeneralStatus {
  ACTIVE = 1,
  INACTIVE = 2,
  PENDING = 3,
  SUSPENDED = 4,
  DELETED = 5,
}

// Status configuration interfaces
export interface StatusConfig {
  value: number | string;
  label: string;
  styleClass: string;
}

export interface StatusMapping {
  emoney: StatusConfig[];
  kyc: StatusConfig[];
  general: StatusConfig[];
}

// Table events
export interface TableEvents {
  onLazyLoad?: (event: any) => void;
  onFilter?: (filters: TableFilter) => void;
  onExport?: () => void;
  onRowSelect?: (rowData: any) => void;
  onSort?: (event: any) => void;
  onHeaderButtonClick?: (buttonType: string) => void;
}
