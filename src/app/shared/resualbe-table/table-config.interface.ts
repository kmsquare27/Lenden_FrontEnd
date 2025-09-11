// table-config.interface.ts
export interface TableColumn {
  field: string;
  header: string;
  type: 'text' | 'number' | 'date' | 'boolean' | 'currency' | 'custom';
  sortable?: boolean;
  filterable?: boolean;
  filterType?: 'text' | 'dropdown' | 'date' | 'number' | 'boolean';
  filterOptions?: { label: string; value: any }[];
  customTemplate?: string; // Template reference name
  width?: string;
  pipe?: string; // For formatting (date, currency, etc.)
  pipeArgs?: any[];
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
}

export interface TableAction {
  icon: string;
  tooltip: string;
  styleClass?: string;
  routerLink?: string[];
  callback?: (rowData: any) => void;
  visible?: (rowData: any) => boolean;
}

export interface FilterConfig {
  field: string;
  type: 'text' | 'dropdown' | 'date' | 'number' | 'boolean';
  label: string;
  options?: { label: string; value: any }[];
  placeholder?: string;
}

export interface TableFilter {
  [key: string]: any;
  pageNumber?: number;
  pageSize?: number;
  sortField?: string;
  sortOrder?: number;
  fromDate?: string;
  toDate?: string;
}

export interface TableResponse<T> {
  data: T[];
  totalItems: number;
  currentPage: number;
  pageSize: number;
}
