import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { CustomerCareService } from '../../customer-care.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { CommonService } from 'src/app/shared/services/common.service';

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

  // Filter options
  filterOptions = {
    complainStatus: '',
    transactionFeatureName: '',
    fromDate: null as any,
    toDate: null as any,
    complainRefNo: ''
  };

  statusOptions = [
    { label: 'All Status', value: '' },
    { label: 'Initiated', value: '0' },
    { label: 'In Progress', value: '1' },
    { label: 'Resolved', value: '2' },
    { label: 'Closed', value: '3' }
  ];

  transactionFeatureOptions = [
    { label: 'All Features', value: '' },
    { label: 'Request Money', value: 'Request Money' },
    { label: 'Mobile Recharge', value: 'Mobile Recharge' },
    { label: 'Send Money', value: 'Send Money' },
    { label: 'Cash In', value: 'Cash In' },
    { label: 'Cash Out', value: 'Cash Out' },
    { label: 'Bill Payment', value: 'Bill Payment' }
  ];

  private unsubscribe$ = new Subject<boolean>();

  constructor(
    private customerCareService: CustomerCareService,
    private alertService: AlertService,
    private commonService: CommonService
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

    const queryParams = {
      // userIdentity: this.userIdentity,
      pageNumber: this.pageNumber,
      pageSize: this.pageSize,
      role: 2,
      ...this.filterOptions
    };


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
    if (this.filterOptions?.fromDate && this.filterOptions?.toDate) {
      this.filterOptions.fromDate = new Date(this.filterOptions.fromDate);
      this.filterOptions.toDate = new Date(this.filterOptions.toDate);

      this.filterOptions.fromDate = this.filterOptions.fromDate
        ? this.filterOptions.fromDate.toISOString().split('T')[0]
        : null;
      this.filterOptions.toDate = this.filterOptions.toDate
        ? this.filterOptions.toDate.toISOString().split('T')[0]
        : null;
    }

    this.pageNumber = 0;
    this.loadComplains();
    op.hide();
  }

  protected onReset(op: OverlayPanel, event: Event): void {
    this.filterOptions = {
      complainStatus: '',
      transactionFeatureName: '',
      fromDate: null,
      toDate: null,
      complainRefNo: ''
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
    return statusMap[status] || 'bg-gray-100 text-gray-800';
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
}
