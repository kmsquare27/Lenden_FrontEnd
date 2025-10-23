import { Component, OnInit } from '@angular/core';
import { MockDataService } from '../../services/mock-data.service';
import {
  DynamicParameter,
  FilterValues,
} from '../../components/dynamic-filter/dynamic-filter.interface';
import {
  DynamicTableConfig,
  PaginationEvent,
} from '../../components/dynamic-table/dynamic-table.interface';

@Component({
  selector: 'app-activity-report',
  templateUrl: './activity-report.component.html',
  styleUrls: ['./activity-report.component.scss'],
})
export class ActivityReportComponent implements OnInit {
  // Report configuration
  reportCode = 'R-ACTIVITY-REPORT';
  reportTitle = 'User Activity Report';

  // Filter configuration
  filterParameters: DynamicParameter[] = [];
  currentFilters: FilterValues = {};

  // Table configuration
  tableData: any[] = [];
  totalItems: number = 0;
  currentPage: number = 1;
  pageSize: number = 10;
  loading: boolean = false;
  loadingFilters: boolean = false;

  tableConfig: DynamicTableConfig = {
    showPagination: true,
    pageSize: 10,
    pageSizeOptions: [10, 20, 30, 50],
    enableSorting: false,
    striped: true,
    bordered: true,
    hover: true,
  };

  // Mock data indicator
  usingMockData: boolean = false;

  constructor(private mockDataService: MockDataService) {}

  ngOnInit(): void {
    this.usingMockData = this.mockDataService.isUsingMockData();
    this.loadReportDefinition();
    this.loadTableData();
  }

  /**
   * Load report definition to get filter parameters
   */
  loadReportDefinition(): void {
    this.loadingFilters = true;

    this.mockDataService.getReportDefinition(this.reportCode).subscribe({
      next: (response) => {
        if (response.responseCode === 'S100000' && response.data.length > 0) {
          const reportDef = response.data[0];
          this.filterParameters = reportDef.dynamicParameterDtoList;
          this.reportTitle = reportDef.reportName || this.reportTitle;
        }
        this.loadingFilters = false;
      },
      error: (err) => {
        console.error('Error loading report definition:', err);
        this.loadingFilters = false;
        this.showError('Failed to load filter configuration');
      },
    });
  }

  /**
   * Load table data with current filters and pagination
   */
  loadTableData(): void {
    this.loading = true;

    this.mockDataService
      .getReportData(
        this.reportCode,
        this.currentFilters,
        this.currentPage,
        this.pageSize
      )
      .subscribe({
        next: (response) => {
          if (response.responseCode === 'S100000') {
            this.tableData = response.data.data || [];
            this.totalItems = response.data.totalItems || 0;
            this.currentPage = response.data.currentPage || 1;
          } else {
            this.showError(response.responseMessage);
          }
          this.loading = false;
        },
        error: (err) => {
          console.error('Error loading table data:', err);
          this.loading = false;
          this.showError('Failed to load data');
        },
      });
  }

  /**
   * Handle filter applied event from dynamic filter component
   */
  onFilterApplied(filters: FilterValues): void {
    console.log('Filters applied:', filters);
    this.currentFilters = filters;
    this.currentPage = 1; // Reset to first page when filters change
    this.loadTableData();
  }

  /**
   * Handle filter reset event from dynamic filter component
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
    // You can navigate to details page or show a modal
    // Example: this.router.navigate(['/activity-details', row['Wallet No']]);
  }

  /**
   * Export report with current filters
   */
  exportReport(): void {
    this.mockDataService
      .exportReport(this.reportCode, this.currentFilters)
      .subscribe({
        next: (response) => {
          if (response.responseCode === 'S100000') {
            this.showSuccess(
              response.data.message ||
                'Export initiated. You will receive an email when ready.'
            );
          } else {
            this.showError(response.responseMessage);
          }
        },
        error: (err) => {
          console.error('Error exporting report:', err);
          this.showError('Failed to export report');
        },
      });
  }

  /**
   * Refresh data
   */
  refreshData(): void {
    this.loadTableData();
  }

  /**
   * Show success message
   */
  private showSuccess(message: string): void {
    alert(message); // Replace with your toast/notification service
  }

  /**
   * Show error message
   */
  private showError(message: string): void {
    alert('Error: ' + message); // Replace with your toast/notification service
  }

  /**
   * Get active filter count
   */
  getActiveFilterCount(): number {
    return Object.keys(this.currentFilters).filter(
      (key) =>
        this.currentFilters[key] !== null &&
        this.currentFilters[key] !== undefined &&
        this.currentFilters[key] !== ''
    ).length;
  }
}
