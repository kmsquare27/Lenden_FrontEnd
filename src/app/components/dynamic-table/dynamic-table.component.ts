import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import {
  DynamicTableResponse,
  DynamicTableColumn,
  DynamicTableConfig,
  PaginationEvent,
} from './dynamic-table.interface';

@Component({
  selector: 'app-dynamic-table',
  templateUrl: './dynamic-table.component.html',
  styleUrls: ['./dynamic-table.component.scss'],
})
export class DynamicTableComponent implements OnInit, OnChanges {
  @Input() data: any[] = [];
  @Input() totalItems: number = 0;
  @Input() currentPage: number = 1;
  @Input() pageSize: number = 10;
  @Input() loading: boolean = false;
  @Input() config: DynamicTableConfig = {
    showPagination: true,
    pageSize: 10,
    pageSizeOptions: [10, 20, 30, 50, 100],
    enableSorting: false,
    striped: true,
    bordered: true,
    hover: true,
  };

  @Output() pageChange = new EventEmitter<PaginationEvent>();
  @Output() rowClick = new EventEmitter<any>();

  columns: DynamicTableColumn[] = [];
  displayedData: any[] = [];
  totalPages: number = 0;

  ngOnInit(): void {
    this.initializeTable();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data'] && !changes['data'].firstChange) {
      this.initializeTable();
    }
  }

  initializeTable(): void {
    if (this.data && this.data.length > 0) {
      this.extractColumns();
      this.displayedData = this.data;
      this.calculateTotalPages();
    } else {
      this.columns = [];
      this.displayedData = [];
    }
  }

  /**
   * Extract column definitions from the first data item
   */
  extractColumns(): void {
    if (this.data.length === 0) return;

    const firstItem = this.data[0];
    this.columns = Object.keys(firstItem).map((key) => ({
      key: key,
      header: key, // Will be formatted by the pipe in template
      type: this.detectColumnType(firstItem[key]),
    }));
  }

  /**
   * Detect column type based on value
   */
  detectColumnType(value: any): 'text' | 'date' | 'number' | 'badge' {
    if (value === null || value === undefined) return 'text';

    // Check if it's a date string
    if (typeof value === 'string' && this.isDateString(value)) {
      return 'date';
    }

    // Check if it's a number
    if (typeof value === 'number') {
      return 'number';
    }

    return 'text';
  }

  /**
   * Check if string is a valid date format
   */
  isDateString(value: string): boolean {
    // Check for ISO 8601 format or other common date formats
    const datePatterns = [
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/, // ISO 8601
      /^\d{4}-\d{2}-\d{2}/, // YYYY-MM-DD
      /^\d{2}\/\d{2}\/\d{4}/, // MM/DD/YYYY
    ];

    return datePatterns.some((pattern) => pattern.test(value)) && !isNaN(Date.parse(value));
  }

  /**
   * Get cell value for display
   */
  getCellValue(row: any, column: DynamicTableColumn): any {
    return row[column.key];
  }

  /**
   * Calculate total pages
   */
  calculateTotalPages(): void {
    this.totalPages = Math.ceil(this.totalItems / this.pageSize);
  }

  /**
   * Handle page change
   */
  onPageChange(page: number): void {
    if (page < 1 || page > this.totalPages) return;

    this.currentPage = page;
    this.pageChange.emit({
      page: this.currentPage,
      pageSize: this.pageSize,
    });
  }

  /**
   * Handle page size change
   */
  onPageSizeChange(newPageSize: number): void {
    this.pageSize = newPageSize;
    this.currentPage = 1; // Reset to first page
    this.calculateTotalPages();

    this.pageChange.emit({
      page: this.currentPage,
      pageSize: this.pageSize,
    });
  }

  /**
   * Handle row click
   */
  onRowClick(row: any): void {
    this.rowClick.emit(row);
  }

  /**
   * Get page numbers for pagination
   */
  getPageNumbers(): number[] {
    const pages: number[] = [];
    const maxPagesToShow = 5;
    const halfPages = Math.floor(maxPagesToShow / 2);

    let startPage = Math.max(1, this.currentPage - halfPages);
    let endPage = Math.min(this.totalPages, startPage + maxPagesToShow - 1);

    if (endPage - startPage < maxPagesToShow - 1) {
      startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return pages;
  }

  /**
   * Check if we should show ellipsis at start
   */
  showStartEllipsis(): boolean {
    const pages = this.getPageNumbers();
    return pages.length > 0 && pages[0] > 1;
  }

  /**
   * Check if we should show ellipsis at end
   */
  showEndEllipsis(): boolean {
    const pages = this.getPageNumbers();
    return pages.length > 0 && pages[pages.length - 1] < this.totalPages;
  }

  /**
   * Get start index for current page
   */
  getStartIndex(): number {
    return (this.currentPage - 1) * this.pageSize + 1;
  }

  /**
   * Get end index for current page
   */
  getEndIndex(): number {
    return Math.min(this.currentPage * this.pageSize, this.totalItems);
  }
}
