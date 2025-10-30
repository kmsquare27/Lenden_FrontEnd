/**
 * Example Parent Component showing how to use DynamicTableComponent with DynamicFilterComponent
 * This is a reference implementation - copy and adapt for your use case
 */

import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import {
  DynamicTableResponse,
  DynamicTableConfig,
  PaginationEvent,
} from './dynamic-table.interface';
import {
  DynamicParameter,
  FilterValues,
  DynamicReportResponse,
} from '../dynamic-filter/dynamic-filter.interface';

@Component({
  selector: 'app-example-table-usage',
  template: `
    <div class="card">
      <section class="user-list-header col-12 d-flex justify-content-space mb-2">
        <div class="user-list-header__title col-6 text-left">
          <h3>Activity Report</h3>
        </div>
        <div class="user-list-header__action col-6 text-right">
          <button
            class="btn btn-outline-primary mx-2"
            type="button"
            (click)="filterPanel.toggle($event)"
          >
            <i class="pi pi-filter"></i> Filter
          </button>
          <button
            class="btn btn-primary"
            type="button"
            (click)="exportReport()"
          >
            Export
          </button>
        </div>
      </section>

      <!-- Dynamic Table -->
      <app-dynamic-table
        [data]="tableData"
        [totalItems]="totalItems"
        [currentPage]="currentPage"
        [pageSize]="pageSize"
        [loading]="loading"
        [config]="tableConfig"
        (pageChange)="onPageChange($event)"
        (rowClick)="onRowClick($event)"
      ></app-dynamic-table>
    </div>

    <!-- Filter Overlay Panel -->
    <p-overlayPanel #filterPanel [showCloseIcon]="true" [style]="{ width: '900px' }">
      <ng-template pTemplate>
        <app-dynamic-filter
          [parameters]="filterParameters"
          [reportCode]="reportCode"
          (filterApplied)="onFilterApplied($event); filterPanel.hide()"
          (filterReset)="onFilterReset(); filterPanel.hide()"
        ></app-dynamic-filter>
      </ng-template>
    </p-overlayPanel>
  `,
})
export class ExampleTableUsageComponent implements OnInit {
  // Filter configuration
  filterParameters: DynamicParameter[] = [];
  reportCode: string = 'R-ACTIVITY-REPORT';
  currentFilters: FilterValues = {};

  // Table configuration
  tableData: any[] = [];
  totalItems: number = 0;
  currentPage: number = 1;
  pageSize: number = 10;
  loading: boolean = false;

  tableConfig: DynamicTableConfig = {
    showPagination: true,
    pageSize: 10,
    pageSizeOptions: [10, 20, 30, 50, 100],
    enableSorting: false,
    striped: true,
    bordered: true,
    hover: true,
  };

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadReportDefinition();
    this.loadTableData();
  }

  /**
   * Load dynamic report definition to get filter parameters
   */
  loadReportDefinition(): void {
    this.http
      .get<DynamicReportResponse>('/api/dynamic-report/definition', {
        params: { reportCode: this.reportCode },
      })
      .subscribe({
        next: (response) => {
          if (response.responseCode === 'S100000' && response.data.length > 0) {
            const reportDef = response.data[0];
            this.filterParameters = reportDef.dynamicParameterDtoList;
          }
        },
        error: (err) => {
          console.error('Error loading report definition:', err);
        },
      });
  }

  /**
   * Load table data with current filters and pagination
   */
  loadTableData(): void {
    this.loading = true;

    // Build query parameters
    let params = new HttpParams()
      .set('pageNumber', (this.currentPage - 1).toString())
      .set('pageSize', this.pageSize.toString());

    // Add filter parameters
    Object.keys(this.currentFilters).forEach((key) => {
      const value = this.currentFilters[key];
      if (value !== null && value !== undefined && value !== '') {
        params = params.set(key, value.toString());
      }
    });

    this.http
      .get<DynamicTableResponse>('/api/report/data', { params })
      .subscribe({
        next: (response) => {
          if (response.responseCode === 'S100000') {
            this.tableData = response.data.data || [];
            this.totalItems = response.data.totalItems || 0;
            this.currentPage = response.data.currentPage || 1;
          }
          this.loading = false;
        },
        error: (err) => {
          console.error('Error loading table data:', err);
          this.loading = false;
        },
      });
  }

  /**
   * Handle filter applied event
   */
  onFilterApplied(filters: FilterValues): void {
    console.log('Filters applied:', filters);
    this.currentFilters = filters;
    this.currentPage = 1; // Reset to first page
    this.loadTableData();
  }

  /**
   * Handle filter reset event
   */
  onFilterReset(): void {
    console.log('Filters reset');
    this.currentFilters = {};
    this.currentPage = 1;
    this.loadTableData();
  }

  /**
   * Handle page change event from table
   */
  onPageChange(event: PaginationEvent): void {
    console.log('Page changed:', event);
    this.currentPage = event.page;
    this.pageSize = event.pageSize;
    this.loadTableData();
  }

  /**
   * Handle row click event
   */
  onRowClick(row: any): void {
    console.log('Row clicked:', row);
    // Navigate to details page or show modal
  }

  /**
   * Export report with current filters
   */
  exportReport(): void {
    const params = {
      ...this.currentFilters,
      reportCode: this.reportCode,
    };

    this.http.post('/api/report/export', params).subscribe({
      next: (response: any) => {
        if (response.responseCode === 'S100000') {
          alert('Report export initiated. You will receive an email when ready.');
        }
      },
      error: (err) => {
        console.error('Error exporting report:', err);
      },
    });
  }
}
