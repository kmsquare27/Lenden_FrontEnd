import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { CustomerCareService } from '../../customer-care.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { CommonService } from 'src/app/shared/services/common.service';
import { environment } from 'src/environments/environment';

const ITEMS_PER_PAGE = 10;

@Component({
  selector: 'app-complain-info-tab',
  templateUrl: './complain-info-tab.component.html',
  styleUrls: ['./complain-info-tab.component.scss']
})
export class ComplainInfoTabComponent implements OnInit, OnDestroy {
  @Input() userIdentity: string = '';
  @Input() isLoading: boolean = false;

  complains: any[] = [];
  totalRecords: number = 0;
  pageSize: number = ITEMS_PER_PAGE;
  pageNumber: number = 0;

  isDataLoading: boolean = false;
  hasError: boolean = false;
  errorMessage: string = '';

  // Modal properties
  isDetailsVisible: boolean = false;
  selectedComplain: any = null;

  // Create complaint modal
  isCreateComplaintVisible: boolean = false;

  // Advanced filter options (following dispute list structure)
  filterOptions = {
    complainStatus: null as any,
    transactionFeatureName: null as any,
    fromDate: null as any,
    toDate: null as any,
    complainRefNo: '',
    transactionRefNo: ''
  };

  statusOptions = [
    { name: 'Initiated', value: '0' },
    { name: 'Pending', value: '1' },
    { name: 'Resolved', value: '2' }
  ];

  transactionFeatureOptions: any[] = [];



  private unsubscribe$ = new Subject<boolean>();

  constructor(
    private customerCareService: CustomerCareService,
    private alertService: AlertService
  ) { }

  ngOnInit(): void {
    if (this.userIdentity) {
      this.loadComplains();
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next(true);
    this.unsubscribe$.complete();
  }

  loadComplains(event?: LazyLoadEvent): void {
    if (!this.userIdentity) {
      return;
    }

    this.isDataLoading = true;
    this.hasError = false;
    this.errorMessage = '';

    // Handle pagination from event
    if (event) {
      this.pageNumber = event.first! / event.rows!;
      this.pageSize = event.rows!;
    }

    const queryParams: any = {
      userIdentity: this.userIdentity,
      pageNumber: this.pageNumber,
      pageSize: this.pageSize,
      role: 2
    };

    // Add filter options
    if (this.filterOptions.complainStatus) {
      queryParams.complainStatus = this.filterOptions.complainStatus.value;
    }
    if (this.filterOptions.transactionFeatureName) {
      queryParams.transactionFeatureName = this.filterOptions.transactionFeatureName.value;
    }
    if (this.filterOptions.fromDate) {
      queryParams.fromDate = this.filterOptions.fromDate;
    }
    if (this.filterOptions.toDate) {
      queryParams.toDate = this.filterOptions.toDate;
    }
    if (this.filterOptions.complainRefNo) {
      queryParams.complainRefNo = this.filterOptions.complainRefNo;
    }
    if (this.filterOptions.transactionRefNo) {
      queryParams.transactionRefNo = this.filterOptions.transactionRefNo;
    }


    this.customerCareService
      .getComplains(queryParams)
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
            this.complains = [];
            this.totalRecords = 0;
          }
        },
        error: (err) => {
          this.isDataLoading = false;
          this.hasError = true;
          this.errorMessage = 'An error occurred while loading complains';
          this.complains = [];
          this.totalRecords = 0;
          console.error('Failed to load complains:', err);
        }
      });
  }

  protected onFilter(op: OverlayPanel, event: Event): void {
    // Format dates if present
    if (this.filterOptions?.fromDate) {
      this.filterOptions.fromDate = new Date(this.filterOptions.fromDate).toISOString().split('T')[0];
    }
    if (this.filterOptions?.toDate) {
      this.filterOptions.toDate = new Date(this.filterOptions.toDate).toISOString().split('T')[0];
    }

    this.pageNumber = 0;
    this.loadComplains();
    op.hide();
  }

  protected onReset(op: OverlayPanel, event: Event): void {
    this.filterOptions = {
      complainStatus: null,
      transactionFeatureName: null,
      fromDate: null,
      toDate: null,
      complainRefNo: '',
      transactionRefNo: ''
    };
    this.pageNumber = 0;
    this.loadComplains();
    op.hide();
  }

  protected loadData(event: LazyLoadEvent): void {
    this.loadComplains(event);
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
    this.loadComplains(); // Refresh the list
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
