/**
 * Example Parent Component showing how to use DynamicFilterComponent
 * This is a reference implementation - copy and adapt for your use case
 */

import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { DynamicParameter, FilterValues, DynamicReportResponse } from './dynamic-filter.interface';

@Component({
  selector: 'app-example-usage',
  template: `
    <div class="card">
      <section class="user-list-header col-12 d-flex justify-content-space mb-2">
        <div class="user-list-header__title col-6 text-left">
          <h3>Distributor Commission Report</h3>
        </div>
        <div class="user-list-header__action col-6 text-right">
          <button
            class="btn btn-outline-primary mx-2"
            type="button"
            (click)="op.toggle($event)"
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

      <!-- Data Table -->
      <p-table
        [value]="reportData"
        [lazy]="true"
        (onLazyLoad)="loadData($event)"
        [paginator]="true"
        [rows]="queryModel.pageSize"
        [rowsPerPageOptions]="[10, 20, 30, 50, 100]"
        [totalRecords]="totalSize"
        [tableStyle]="{ 'min-width': '50rem' }"
        [showCurrentPageReport]="true"
        currentPageReportTemplate="Showing {first} to {last} of {totalRecords} entries"
      >
        <!-- Table content here -->
      </p-table>
    </div>

    <!-- Filter Overlay Panel -->
    <p-overlayPanel #op [showCloseIcon]="true" [style]="{ width: '900px' }">
      <ng-template pTemplate>
        <app-dynamic-filter
          [parameters]="filterParameters"
          [reportCode]="reportCode"
          (filterApplied)="onFilterApplied($event); op.hide()"
          (filterReset)="onFilterReset(); op.hide()"
        ></app-dynamic-filter>
      </ng-template>
    </p-overlayPanel>
  `
})
export class ExampleUsageComponent implements OnInit {
  // Dynamic filter configuration
  filterParameters: DynamicParameter[] = [];
  reportCode: string = 'R-DISTRIBUTOR-COMMISSION-REPORT';
  currentFilters: FilterValues = {};

  // Table data
  reportData: any[] = [];
  totalSize: number = 0;
  queryModel: any = {
    pageNumber: 0,
    pageSize: 10
  };

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadReportDefinition();
  }

  /**
   * Load dynamic report definition to get filter parameters
   */
  loadReportDefinition(): void {
    this.http.get<DynamicReportResponse>('/api/dynamic-report/definition', {
      params: { reportCode: this.reportCode }
    }).subscribe({
      next: (response) => {
        if (response.responseCode === 'S100000' && response.data.length > 0) {
          const reportDef = response.data[0];
          this.filterParameters = reportDef.dynamicParameterDtoList;
          
          // Optional: Set filter range in days
          // this.filterRangeInDays = reportDef.filterRangeInDays;
        }
      },
      error: (err) => {
        console.error('Error loading report definition:', err);
      }
    });
  }

  /**
   * Handle filter applied event from dynamic filter component
   */
  onFilterApplied(filters: FilterValues): void {
    console.log('Filters applied:', filters);
    this.currentFilters = filters;
    
    // Reset to first page when filters change
    this.queryModel.pageNumber = 0;
    
    // Reload data with new filters
    this.loadReportData();
  }

  /**
   * Handle filter reset event from dynamic filter component
   */
  onFilterReset(): void {
    console.log('Filters reset');
    this.currentFilters = {};
    this.queryModel.pageNumber = 0;
    
    // Reload data without filters
    this.loadReportData();
  }

  /**
   * Load table data (called by PrimeNG lazy loading)
   */
  loadData(event: any): void {
    this.queryModel.pageNumber = event.first / event.rows;
    this.queryModel.pageSize = event.rows;
    
    this.loadReportData();
  }

  /**
   * Fetch report data from API with filters and pagination
   */
  loadReportData(): void {
    // Combine filters with pagination params
    const params: FilterValues = {
      ...this.currentFilters,
      pageNumber: this.queryModel.pageNumber,
      pageSize: this.queryModel.pageSize
    };

    this.http.get<any>('/api/report/data', { params }).subscribe({
      next: (response) => {
        if (response.responseCode === 'S100000') {
          this.reportData = response.data.data || [];
          this.totalSize = response.data.totalItems || 0;
        }
      },
      error: (err) => {
        console.error('Error loading report data:', err);
      }
    });
  }

  /**
   * Export report with current filters
   */
  exportReport(): void {
    const params: FilterValues = {
      ...this.currentFilters,
      reportCode: this.reportCode
    };

    this.http.post('/api/report/export', params).subscribe({
      next: (response: any) => {
        if (response.responseCode === 'S100000') {
          // Handle successful export request
          alert('Report generation requested. You will receive an email when ready.');
        }
      },
      error: (err) => {
        console.error('Error exporting report:', err);
      }
    });
  }
}
