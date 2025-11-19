import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import {
  DynamicTableColumn,
  DynamicTableConfig,
  PaginationEvent,
} from './dynamic-table.interface';
import { JsonViewerModalComponent } from '../json-viewer-modal/json-viewer-modal.component';

@Component({
  selector: 'app-dynamic-table',
  templateUrl: './dynamic-table.component.html',
  styleUrls: ['./dynamic-table.component.scss'],
  providers: [DialogService],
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
  ref: DynamicDialogRef | undefined;

  constructor(private dialogService: DialogService) {}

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

    const keys = Object.keys(this.data[0]);
    this.columns = keys.map((key) => {
      let isJson = false;
      let type: 'text' | 'date' | 'number' | 'badge' | 'json' = 'text';

      for (const row of this.data) {
        const value = row[key];
        if (this.detectColumnType(value) === 'json') {
          isJson = true;
          break;
        }
        // Optionally, set the first non-empty type as fallback type
        if (type === 'text' && typeof value === 'number') type = 'number';
        else if (type === 'text' && this.detectColumnType(value) === 'date')
          type = 'date';
      }

      return {
        key,
        header: key,
        type: isJson ? 'json' : type,
      };
    });
  }

  /**
   * Detect column type based on value
   */
  detectColumnType(value: any): 'text' | 'date' | 'number' | 'badge' | 'json' {
    if (value === null || value === undefined) return 'text';

    // Check if it's a JSON string or object
    if (this.isJsonValue(value)) {
      return 'json';
    }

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

    return (
      datePatterns.some((pattern) => pattern.test(value)) &&
      !Number.isNaN(Date.parse(value))
    );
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
   * Handle PrimeNG table page change
   */
  onPrimeNgPageChange(event: any): void {
    // PrimeNG pagination event: { first: number, rows: number }
    const page = Math.floor(event.first / event.rows) + 1;
    const pageSize = event.rows;

    this.currentPage = page;
    this.pageSize = pageSize;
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
   * Check if value is JSON (object or valid JSON string)
   */
  isJsonValue(value: any): boolean {
    // If it's already an object (but not Date or Array), it's JSON
    if (
      typeof value === 'object' &&
      value !== null &&
      !(value instanceof Date) &&
      !Array.isArray(value)
    ) {
      return true;
    }

    // If it's a string, try to parse it as JSON
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (
        (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
        (trimmed.startsWith('[') && trimmed.endsWith(']'))
      ) {
        try {
          const parsed = JSON.parse(trimmed);
          return typeof parsed === 'object' && parsed !== null;
        } catch (e) {
          return false;
        }
      }
    }

    return false;
  }

  /**
   * Open JSON viewer modal
   */
  openJsonModal(content: any, columnName: string): void {
    this.ref = this.dialogService.open(JsonViewerModalComponent, {
      data: {
        content: content,
        columnName: columnName,
      },
      header: columnName,
      width: '600px',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
      maximizable: true,
    });
  }
}
