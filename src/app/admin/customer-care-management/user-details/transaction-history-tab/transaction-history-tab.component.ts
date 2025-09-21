import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { CustomerCareService } from '../../customer-care.service';
import { AlertService } from 'src/app/shared/services/alert.service';

@Component({
  selector: 'app-transaction-history-tab',
  templateUrl: './transaction-history-tab.component.html',
  styleUrls: ['./transaction-history-tab.component.scss']
})
export class TransactionHistoryTabComponent implements OnInit, OnDestroy {
  @Input() userIdentity: string = '';
  @Input() isLoading: boolean = false;

  transactions: any[] = [];
  totalRecords: number = 0;
  pageSize: number = 10;
  pageNumber: number = 0;

  isDataLoading: boolean = false;
  hasError: boolean = false;
  errorMessage: string = '';

  // Filter options
  filterOptions = {
    transactionType: '',
    status: '',
    fromDate: null,
    toDate: null
  };

  transactionTypes = [
    { label: 'All Types', value: '' },
    { label: 'Send Money', value: 'SEND_MONEY' },
    { label: 'Cash In', value: 'CASH_IN' },
    { label: 'Cash Out', value: 'CASH_OUT' },
    { label: 'Add Money', value: 'ADD_MONEY' },
    { label: 'Payment', value: 'PAYMENT' }
  ];

  statusOptions = [
    { label: 'All Status', value: '' },
    { label: 'Success', value: 'SUCCESS' },
    { label: 'Failed', value: 'FAILED' },
    { label: 'Pending', value: 'PENDING' }
  ];

  private unsubscribe$ = new Subject<boolean>();

  constructor(
    private customerCareService: CustomerCareService,
    private alertService: AlertService
  ) { }

  ngOnInit(): void {
    if (this.userIdentity) {
      this.loadTransactionHistory();
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next(true);
    this.unsubscribe$.complete();
  }

  loadTransactionHistory(event?: any): void {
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
      page: this.pageNumber,
      size: this.pageSize,
      ...this.filterOptions
    };

    this.customerCareService
      .getTransactionHistory(this.userIdentity, queryParams)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response) => {
          this.isDataLoading = false;

          if (response.body && response.body.responseCode === 'S100000') {
            this.transactions = response.body.data?.content || [];
            this.totalRecords = response.body.data?.totalElements || 0;
          } else {
            this.hasError = true;
            this.errorMessage = response.body?.responseMessage || 'Failed to load transaction history';
            this.alertService.showErrorMessage(this.errorMessage);
          }
        },
        error: (error) => {
          this.isDataLoading = false;
          this.hasError = true;
          this.errorMessage = 'An error occurred while loading transaction history';
          this.transactions = [];
          this.totalRecords = 0;
          console.error('Transaction history error:', error);
          this.alertService.showErrorMessage(this.errorMessage);
        }
      });
  }

  applyFilters(): void {
    this.pageNumber = 0; // Reset to first page
    this.loadTransactionHistory();
  }

  clearFilters(): void {
    this.filterOptions = {
      transactionType: '',
      status: '',
      fromDate: null,
      toDate: null
    };
    this.pageNumber = 0;
    this.loadTransactionHistory();
  }

  retryLoad(): void {
    this.loadTransactionHistory();
  }

  getStatusClasses(status: string): string {
    switch (status?.toLowerCase()) {
      case 'success':
        return 'bg-green-100 text-green-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  getTransactionTypeClasses(type: string): string {
    switch (type?.toLowerCase()) {
      case 'send_money':
        return 'bg-blue-100 text-blue-800';
      case 'cash_in':
        return 'bg-green-100 text-green-800';
      case 'cash_out':
        return 'bg-orange-100 text-orange-800';
      case 'add_money':
        return 'bg-purple-100 text-purple-800';
      case 'payment':
        return 'bg-indigo-100 text-indigo-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }
}
