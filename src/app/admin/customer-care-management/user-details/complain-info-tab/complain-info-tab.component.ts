import { Component, Input, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { CustomerCareService } from '../../customer-care.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { Table } from 'primeng/table';
import { CommonService } from 'src/app/shared/services/common.service';
import { environment } from 'src/environments/environment';
import { QueryModel } from 'src/app/shared/common/query.model';
import { format } from 'date-fns';

const ITEMS_PER_PAGE = 10;

class ComplainInfoFilter extends QueryModel {
  complainStatus?: any | null = null;
  complainType?: any | null = null;
  transactionFeatureName?: any | null = null;
  fromDate?: any | null = null;
  toDate?: any | null = null;
  complainRefNo?: string | null = null;
  transactionRefNo?: string | null = null;
  createdBy?: string | null = null;

  constructor(pageNo: number = 0, size: number = ITEMS_PER_PAGE) {
    super(pageNo, size);
  }
}

@Component({
  selector: 'app-complain-info-tab',
  templateUrl: './complain-info-tab.component.html',
  styleUrls: ['./complain-info-tab.component.scss']
})
export class ComplainInfoTabComponent implements OnInit, OnDestroy {
  @Input() userIdentity: string = '';
  @Input() isLoading: boolean = false;
  @ViewChild('dataTable') dataTable!: Table;

  complains: any[] = [];
  totalRecords: number = 0;

  isDataLoading: boolean = false;
  hasError: boolean = false;
  errorMessage: string = '';
  private isResetting = false;

  // Query model for filtering and pagination
  queryModel: ComplainInfoFilter = new ComplainInfoFilter();

  // Modal properties
  isDetailsVisible: boolean = false;
  selectedComplain: any = null;

  // Create complaint modal
  isCreateComplaintVisible: boolean = false;

  statusOptions = [
    { name: 'All', value: null },
    { name: 'Initiated', value: '0' },
    { name: 'Pending', value: '1' },
    { name: 'Resolved', value: '2' }
  ];

  complainTypeOptions: any[] = [
    { name: 'All', value: null }
  ];

  transactionFeatureOptions: any[] = [
    { name: 'All', value: null }
  ];



  private unsubscribe$ = new Subject<boolean>();

  constructor(
    private customerCareService: CustomerCareService,
    private alertService: AlertService,
    private commonService: CommonService
  ) { }

  ngOnInit(): void {
    if (this.userIdentity) {
      this.loadComplainHistory();
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next(true);
    this.unsubscribe$.complete();
  }

  loadComplainHistory(): void {
    if (!this.userIdentity) {
      return;
    }

    this.isDataLoading = true;
    this.hasError = false;
    this.errorMessage = '';

    // Clean query model by removing null/empty values
    const queryParams = this.cleanQueryModel();

    this.customerCareService
      .getComplains({
        userIdentity: this.userIdentity,
        role: 1,
        ...queryParams
      })
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response) => {
          this.isDataLoading = false;

          if (response && response.responseCode === 'S100000') {
            this.hasError = false;
            this.errorMessage = '';
            this.complains = response.data?.data || [];
            this.totalRecords = response.data?.totalItems || 0;
          } else {
            this.hasError = true;
            this.errorMessage = response?.responseMessage || 'Failed to load complains';
            this.alertService.showErrorMessage(this.errorMessage);
          }
        },
        error: (error) => {
          this.isDataLoading = false;
          this.hasError = true;
          this.errorMessage = 'An error occurred while loading complains';
          this.complains = [];
          this.totalRecords = 0;
          console.error('Complain history error:', error);
          this.alertService.showErrorMessage(this.errorMessage);
        }
      });
  }

  private cleanQueryModel(): any {
    const cleaned: any = {
      pageNumber: this.queryModel.pageNumber,
      pageSize: this.queryModel.pageSize,
      sortBy: this.queryModel.sortBy,
      sortOrder: this.queryModel.sortOrder
    };

    if (this.queryModel.fromDate) {
      cleaned.fromDate = format(this.queryModel.fromDate, 'yyyy-MM-dd');
    }

    if (this.queryModel.toDate) {
      cleaned.toDate = format(this.queryModel.toDate, 'yyyy-MM-dd');
    }

    if (this.queryModel.complainStatus) {
      cleaned.complainStatus = this.queryModel.complainStatus;
    }

    if (this.queryModel.complainType) {
      cleaned.complainType = this.queryModel.complainType;
    }

    if (this.queryModel.transactionFeatureName) {
      cleaned.transactionFeatureName = this.queryModel.transactionFeatureName;
    }

    if (this.queryModel.complainRefNo?.trim()) {
      cleaned.complainRefNo = this.queryModel.complainRefNo.trim();
    }

    if (this.queryModel.transactionRefNo?.trim()) {
      cleaned.transactionRefNo = this.queryModel.transactionRefNo.trim();
    }

    if (this.queryModel.createdBy?.trim()) {
      cleaned.createdBy = this.queryModel.createdBy.trim();
    }

    return cleaned;
  }

  protected onFilter(op?: OverlayPanel, event?: Event): void {
    if (!this.hasAdvanceFilterValues()) {
      this.alertService.showWarningMessage('Please select or enter at least one filter criteria to search.');
      return;
    }

    // Handle date formatting if dates are provided
    if (this.queryModel?.fromDate && this.queryModel?.toDate) {
      this.queryModel.fromDate = new Date(this.queryModel.fromDate);
      this.queryModel.toDate = new Date(this.queryModel.toDate);

      this.queryModel.fromDate = this.queryModel.fromDate
        ? this.queryModel.fromDate.toISOString().split('T')[0]
        : null;
      this.queryModel.toDate = this.queryModel.toDate
        ? this.queryModel.toDate.toISOString().split('T')[0]
        : null;
    }

    // Reset pagination when filtering
    this.queryModel.pageNumber = 0;
    this.queryModel.pageSize = ITEMS_PER_PAGE;

    // Reset the table pagination to page 1
    if (this.dataTable) {
      this.dataTable.first = 0;
    }

    this.loadComplainHistory();
    if (op) {
      op.hide();
    }
  }

  protected onReset(op?: OverlayPanel, event?: Event): void {
    if (!this.hasAdvanceFilterValues()) {
      this.alertService.showWarningMessage('No filters are applied to reset.');
      return;
    }

    // Follow aggregator component pattern
    this.isResetting = true;
    this.queryModel = new ComplainInfoFilter();
    this.loadComplainHistory();

    if (this.dataTable) {
      this.dataTable.reset();
    }

    this.isResetting = false;
    if (op) {
      op.hide();
    }
  }

  protected loadData(event: LazyLoadEvent): void {
    // Skip if we're in the middle of a reset operation
    if (this.isResetting) {
      return;
    }

    this.queryModel = {
      ...this.queryModel,
      pageNumber: event.first! / event.rows!,
      pageSize: event.rows!
    };

    this.loadComplainHistory();
  }

  onFieldChange(event: string, field: keyof ComplainInfoFilter) {
    (this.queryModel as any)[field] = event.trim();

    if (!(this.queryModel[field] as string)) {
      (this.queryModel as any)[field] = null;
    }
  }

  private hasAdvanceFilterValues(): boolean {
    return !!(this.queryModel.fromDate ||
              this.queryModel.toDate ||
              this.queryModel.complainStatus ||
              this.queryModel.complainType ||
              this.queryModel.transactionFeatureName ||
              this.queryModel.complainRefNo?.toString().trim() ||
              this.queryModel.transactionRefNo?.toString().trim() ||
              this.queryModel.createdBy?.toString().trim());
  }

  getStatusClasses(status: number): string {
    const statusMap: { [key: number]: string } = {
      0: 'bg-blue-100 text-blue-800',      // Initiated
      1: 'bg-yellow-100 text-yellow-800',  // In Progress
      2: 'bg-green-100 text-green-800',    // Resolved
      3: 'bg-gray-100 text-gray-800'       // Closed
    };
    return statusMap[status] || '';
  }

  viewComplainDetails(complain: any): void {
    this.selectedComplain = complain;
    this.isDetailsVisible = true;
  }

  closeDetailsDialog(): void {
    this.isDetailsVisible = false;
    this.selectedComplain = null;
  }

  formatDateTime(dateStr: string): string {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getStatusText(status: number): string {
    const statusMap: { [key: number]: string } = {
      0: 'Initiated',
      1: 'In Progress',
      2: 'Resolved',
      3: 'Closed'
    };
    return statusMap[status] || 'Unknown';
  }

  // Show create complaint modal
  showCreateComplaintModal(): void {
    this.isCreateComplaintVisible = true;
  }

  // Handle complaint created event
  onComplaintCreated(): void {
    this.loadComplainHistory(); // Refresh the list
  }

  // Download uploaded document
  downloadUploadedDocument(complain: any): void {
    if (complain.uploadedDocumentList) {
      const documentUrl = environment.imageBaseUrl + complain.uploadedDocumentList;
      const link = document.createElement('a');
      link.href = documentUrl;
      link.download = complain.uploadedDocumentList.split('/').pop() || 'document';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }

  // Elapsed time display (following dispute list logic)
  getElapsedTimeDisplay(createdDate: string | Date): string {
    const created = new Date(createdDate);
    const now = new Date();
    const diffInMs = now.getTime() - created.getTime();
    const diffInSeconds = Math.floor(diffInMs / 1000);
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);
    const remainingHours = diffInHours % 24;
    const remainingMinutes = diffInMinutes % 60;

    const parts = [];

    if (diffInDays > 0) {
      parts.push(`${diffInDays} day${diffInDays !== 1 ? 's' : ''}`);
    }

    if (remainingHours > 0) {
      parts.push(`${remainingHours} hr${remainingHours !== 1 ? 's' : ''}`);
    }

    if (remainingMinutes > 0 || (diffInDays === 0 && diffInHours === 0)) {
      parts.push(`${remainingMinutes} min${remainingMinutes !== 1 ? 's' : ''}`);
    }

    if (diffInSeconds < 60) {
      return 'Just now';
    }

    return parts.join(' ');
  }
}
