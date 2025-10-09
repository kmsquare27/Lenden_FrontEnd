import { Component, Input, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { CustomerCareService } from '../../customer-care.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { CommonService } from 'src/app/shared/services/common.service';
import { Table } from 'primeng/table';

const ITEMS_PER_PAGE = 10;

@Component({
  selector: 'app-tokenization-info-tab',
  templateUrl: './tokenization-info-tab.component.html',
  styleUrls: ['./tokenization-info-tab.component.scss']
})
export class TokenizationInfoTabComponent implements OnInit, OnDestroy {
  @ViewChild('dataTable') dataTable!: Table;
  
  @Input() userIdentity: string = '';
  @Input() userDetails: any = {};
  @Input() isLoading: boolean = false;

  tokens: any[] = [];
  totalRecords: number = 0;
  pageSize: number = ITEMS_PER_PAGE;
  pageNumber: number = 0;

  isDataLoading: boolean = false;
  hasError: boolean = false;
  errorMessage: string = '';

  // Filter options
  filterOptions = {
    tokenStatus: '',
    tokenType: '',
    fromDate: null as any,
    toDate: null as any
  };

  tokenStatusOptions = [
    { label: 'All Status', value: '' },
    { label: 'Active', value: 'Active' },
    { label: 'Inactive', value: 'Inactive' },
    { label: 'Expired', value: 'Expired' }
  ];

  tokenTypeOptions = [
    { label: 'All Types', value: '' },
    { label: 'Card Token', value: 'Card Token' },
    { label: 'Account Token', value: 'Account Token' },
    { label: 'Device Token', value: 'Device Token' }
  ];

  private unsubscribe$ = new Subject<boolean>();

  constructor(
    private customerCareService: CustomerCareService,
    private alertService: AlertService,
    private commonService: CommonService
  ) { }

  ngOnInit(): void {
    if (this.userIdentity) {
      this.loadTokenizationInfo();
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next(true);
    this.unsubscribe$.complete();
  }

  loadTokenizationInfo(event?: LazyLoadEvent): void {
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
      userIdentity: this.userIdentity,
      pageNumber: this.pageNumber,
      pageSize: this.pageSize,
      ...this.filterOptions
    };

    // TODO: Replace with actual service call when API is available
    // For now, using mock data or empty array
    this.isDataLoading = false;
    this.tokens = [];
    this.totalRecords = 0;

    /*
    // Uncomment when API is ready:
    this.customerCareService
      .getTokenizationInfo(queryParams)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response) => {
          this.isDataLoading = false;
          if (response && response.responseCode === 'S100000') {
            this.hasError = false;
            this.errorMessage = '';
            this.tokens = response.data?.data || [];
            this.totalRecords = response.data?.totalItems || 0;
          } else {
            this.hasError = true;
            this.errorMessage = response?.responseMessage || 'Failed to load tokenization info';
            this.tokens = [];
            this.totalRecords = 0;
          }
        },
        error: (err) => {
          this.isDataLoading = false;
          this.hasError = true;
          this.errorMessage = 'An error occurred while loading tokenization info';
          this.tokens = [];
          this.totalRecords = 0;
          console.error('Failed to load tokenization info:', err);
        }
      });
    */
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
    
    // Reset the table pagination to page 1
    if (this.dataTable) {
      this.dataTable.first = 0;
    }
    
    this.loadTokenizationInfo();
    op.hide();
  }

  protected onReset(op: OverlayPanel, event: Event): void {
    this.filterOptions = {
      tokenStatus: '',
      tokenType: '',
      fromDate: null,
      toDate: null
    };
    this.pageNumber = 0;
    
    // Reset the table pagination
    if (this.dataTable) {
      this.dataTable.reset();
    }
    
    this.loadTokenizationInfo();
    op.hide();
  }

  protected loadData(event: LazyLoadEvent): void {
    this.loadTokenizationInfo(event);
  }

  getTokenStatusClass(status: string): string {
    const statusMap: { [key: string]: string } = {
      'active': 'bg-green-100 text-green-800',
      'inactive': 'bg-gray-100 text-gray-800',
      'expired': 'bg-red-100 text-red-800'
    };
    return statusMap[status?.toLowerCase()] || 'bg-gray-100 text-gray-800';
  }

  getTokenTypeClass(type: string): string {
    const typeMap: { [key: string]: string } = {
      'card token': 'bg-blue-100 text-blue-800',
      'account token': 'bg-purple-100 text-purple-800',
      'device token': 'bg-indigo-100 text-indigo-800'
    };
    return typeMap[type?.toLowerCase()] || 'bg-gray-100 text-gray-800';
  }
}
