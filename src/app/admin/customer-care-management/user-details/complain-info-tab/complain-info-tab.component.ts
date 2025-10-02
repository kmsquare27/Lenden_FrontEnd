import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { CustomerCareService } from '../../customer-care.service';
import { AlertService } from 'src/app/shared/services/alert.service';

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
  pageSize: number = 10;
  pageNumber: number = 0;

  isDataLoading: boolean = false;
  hasError: boolean = false;
  errorMessage: string = '';

  // Filter options
  filterOptions = {
    complainStatus: '',
    transactionFeatureName: '',
    fromDate: null,
    toDate: null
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

  loadComplains(event?: any): void {
    if (!this.userIdentity) {
      return;
    }

    this.isDataLoading = true;
    this.hasError = false;
    this.errorMessage = '';

    // Handle pagination from event
    if (event) {
      this.pageNumber = event.first / event.rows;
      this.pageSize = event.rows;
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

  applyFilters(): void {
    this.pageNumber = 0;
    this.loadComplains();
  }

  clearFilters(): void {
    this.filterOptions = {
      complainStatus: '',
      transactionFeatureName: '',
      fromDate: null,
      toDate: null
    };
    this.pageNumber = 0;
    this.loadComplains();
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
    // TODO: Implement view complain details
    console.log('View complain details:', complain);
  }
}
