export interface DynamicTableResponse<T = any> {
  responseCode: string;
  responseMessage: string;
  data: DynamicTableData<T>;
}

export interface DynamicTableData<T = any> {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  data: T[];
}

export interface DynamicTableColumn {
  key: string;
  header: string;
  type?: 'text' | 'date' | 'number' | 'badge' | 'json';
  format?: string;
  width?: string;
}

export interface DynamicTableConfig {
  showPagination?: boolean;
  showSearch?: boolean;
  showExport?: boolean;
  pageSize?: number;
  pageSizeOptions?: number[];
  enableSorting?: boolean;
  stickyHeader?: boolean;
  striped?: boolean;
  bordered?: boolean;
  hover?: boolean;
}

export interface PaginationEvent {
  page: number;
  pageSize: number;
}
