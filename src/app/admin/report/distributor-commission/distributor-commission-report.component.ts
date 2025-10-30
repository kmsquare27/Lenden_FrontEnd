import { Component, OnInit, ViewChild } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { OverlayPanel } from 'primeng/overlaypanel';
import {
  DynamicParameter,
  FilterValues,
  DynamicReportResponse,
} from '../../../components/dynamic-filter/dynamic-filter.interface';
import {
  DynamicTableResponse,
  DynamicTableConfig,
  PaginationEvent,
} from '../../../components/dynamic-table/dynamic-table.interface';
import { GenerateReportService } from '../../../shared/services/generate-report.service';
import { AlertService } from 'src/app/shared/services/alert.service';

@Component({
  selector: 'app-distributor-commission-report',
  templateUrl: './distributor-commission-report.component.html',
  styleUrls: ['./distributor-commission-report.component.scss'],
})
export class DistributorCommissionReportComponent implements OnInit {
  @ViewChild('filterPanel') filterPanel!: OverlayPanel;

  // Report configuration
  reportCode: string = 'R-DISTRIBUTOR-COMMISSION-REPORT';
  reportTitle: string = 'Distributor Commission Report';
  filterRangeInDays: number = 31; // Default, will be set from report definition

  // Filter configuration
  filterParameters: DynamicParameter[] = [];
  currentFilters: FilterValues = {};

  // Table configuration
  tableData: any[] = [];
  totalItems: number = 0;
  currentPage: number = 1;
  pageSize: number = 10;
  loading: boolean = false;
  downloadLoading: boolean = false;
  showDownloadConfirmModal: boolean = false;
  downloadDateRangeText: string = '';

  tableConfig: DynamicTableConfig = {
    showPagination: true,
    pageSize: 10,
    pageSizeOptions: [10, 20, 30, 50, 100],
    enableSorting: false,
    striped: true,
    bordered: true,
    hover: true,
  };

  constructor(
    private generateReportService: GenerateReportService,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.loadReportDefinition();
    this.loadTableData();
  }

  /**
   * Load dynamic report definition to get filter parameters
   */
  loadReportDefinition(): void {
    this.loading = true;
    this.generateReportService
      .getDynamicReportDefinition(this.reportCode)
      .subscribe({
        next: (response: DynamicReportResponse) => {
          if (response.responseCode === 'S100000' && response.data.length > 0) {
            const reportDef = response.data[0];
            this.filterParameters = reportDef.dynamicParameterDtoList;
            this.reportTitle = reportDef.reportName || this.reportTitle;
            this.filterRangeInDays = reportDef.filterRangeInDays || 31;
          } else {
            this.alertService.showErrorMessage('reportcode not found');
          }
          this.loading = false;
        },
        error: (err) => {
          this.alertService.showErrorMessage(err);
          this.loading = false;
        },
      });
  }

  /**
   * Load table data using GET API with current filters and pagination
   */
  loadTableData(): void {
    this.loading = true;

    // Build query params
    let params = new HttpParams()
      .set('reportCode', this.reportCode)
      .set('pageNumber', (this.currentPage - 1).toString())
      .set('pageSize', this.pageSize.toString());

    // Add filter parameters
    Object.keys(this.currentFilters).forEach((key) => {
      const value = this.currentFilters[key];
      if (value !== null && value !== undefined && value !== '') {
        params = params.set(key, value.toString());
      }
    });

    this.generateReportService.getDynamicPaginationData(params).subscribe({
      next: (response: DynamicTableResponse) => {
        if (response.responseCode === 'S100000') {
          this.tableData = response.data.data || [];
          this.totalItems = response.data.totalItems || 0;
          this.currentPage = response.data.currentPage || 1;
        } else {
          this.alertService.showErrorMessage(response.responseMessage);
          this.tableData = [];
          this.totalItems = 0;
        }
        this.loading = false;
      },
      error: (err) => {
        this.alertService.showErrorMessage(err);
        this.tableData = [];
        this.totalItems = 0;
        this.loading = false;
      },
    });
  }

  /**
   * Handle filter applied event
   */
  onFilterApplied(filters: FilterValues): void {
    this.alertService.showSuccessMessage('Filters applied successfully');
    this.currentFilters = filters;
    this.currentPage = 1; // Reset to first page
    this.loadTableData();
  }

  /**
   * Handle filter reset event
   */
  onFilterReset(): void {
    this.alertService.showSuccessMessage('Filters reset successfully');
    this.currentFilters = {};
    this.currentPage = 1;
    this.tableData = [];
    this.totalItems = 0;
  }

  /**
   * Handle page change event from table
   */
  onPageChange(event: PaginationEvent): void {
    this.alertService.showSuccessMessage('Page changed successfully');
    this.currentPage = event.page;
    this.pageSize = event.pageSize;
    this.loadTableData();
  }

  /**
   * Handle row click event
   */
  onRowClick(row: any): void {
    this.alertService.showSuccessMessage('Row clicked successfully');
    // Add custom navigation or detail view logic here
  }

  /**
   * Request download - shows confirmation modal first
   */
  onDownloadRequest(): void {
    // Validate date range for download
    const fromDateStr = this.currentFilters['fromDate'];
    const toDateStr = this.currentFilters['toDate'];

    if (fromDateStr && toDateStr) {
      const fromDate = new Date(fromDateStr);
      const toDate = new Date(toDateStr);
      const diffTime = Math.abs(toDate.getTime() - fromDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

      if (diffDays > this.filterRangeInDays) {
        this.alertService.showErrorMessage(
          `You can only download data for a maximum of ${this.filterRangeInDays} days at a time.`
        );
        return;
      }

      // Format date range text
      this.downloadDateRangeText = `${this.formatDate(
        fromDate
      )} to ${this.formatDate(toDate)}`;
    } else if (fromDateStr || toDateStr) {
      this.alertService.showErrorMessage(
        'Please select both From Date and To Date for download request.'
      );
      return;
    } else {
      // Default to today if no date is selected
      const today = new Date();
      this.downloadDateRangeText = this.formatDate(today);
    }

    // Show confirmation modal
    this.showDownloadConfirmModal = true;
  }

  /**
   * Confirm download - calls the POST API to generate report
   */
  confirmDownload(): void {
    this.downloadLoading = true;

    const payload: any = {
      reportCode: this.reportCode,
    };

    // Always include fromDate/toDate in payload, defaulting to today if missing
    const fromDateStr = this.currentFilters['fromDate'];
    const toDateStr = this.currentFilters['toDate'];

    if (fromDateStr && toDateStr) {
      const fromDate = new Date(fromDateStr);
      const toDate = new Date(toDateStr);
      payload.fromDate = this.formatDateForApi(fromDate);
      payload.toDate = this.formatDateForApi(toDate);
    } else {
      const today = new Date();
      payload.fromDate = this.formatDateForApi(today);
      payload.toDate = this.formatDateForApi(today);
    }

    // Include other filters except date fields
    Object.keys(this.currentFilters).forEach((key) => {
      if (key !== 'fromDate' && key !== 'toDate') {
        const value =
          this.currentFilters[key as keyof typeof this.currentFilters];
        if (value !== undefined && value !== null && value !== '') {
          payload[key] = value;
        }
      }
    });

    this.generateReportService.generateDynamicReport(payload).subscribe({
      next: (response: any) => {
        this.showDownloadConfirmModal = false;
        if (response.responseCode === 'S100000') {
          this.alertService.showSuccessMessage(
            'Report download request submitted successfully. You will be notified when the report is ready.'
          );
        } else {
          this.alertService.showErrorMessage(
            'Failed to request download: ' + response.responseMessage
          );
        }
        this.downloadLoading = false;
      },
      error: (err) => {
        this.showDownloadConfirmModal = false;
        this.alertService.showErrorMessage(err);
        this.downloadLoading = false;
      },
    });
  }

  /**
   * Cancel download
   */
  cancelDownload(): void {
    this.showDownloadConfirmModal = false;
  }

  /**
   * Format date to dd-MM-yyyy
   */
  private formatDate(date: Date): string {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }

  private formatDateForApi(date: Date): string {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${year}-${month}-${day}`; // yyyy-MM-dd
  }

  /**
   * Toggle filter panel
   */
  toggleFilterPanel(event: Event): void {
    if (this.filterPanel) {
      this.filterPanel.toggle(event);
    }
  }
}
