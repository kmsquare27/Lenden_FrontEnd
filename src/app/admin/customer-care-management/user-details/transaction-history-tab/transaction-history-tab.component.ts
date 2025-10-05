import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { Subject, takeUntil, forkJoin, of, catchError } from 'rxjs';
import { CustomerCareService } from '../../customer-care.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { CommonService } from 'src/app/shared/services/common.service';
import { ChargeService } from 'src/app/admin/charges-fees/charge.service';
import { TransactionFeatureService } from 'src/app/admin/transaction/transaction-feature/transaction-feature.service';
import { USER_TYPE_LIST } from 'src/app/shared/common/common.constant';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import * as saveAs from 'file-saver';

const ITEMS_PER_PAGE = 10;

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
  pageSize: number = ITEMS_PER_PAGE;
  pageNumber: number = 0;

  isDataLoading: boolean = false;
  hasError: boolean = false;
  errorMessage: string = '';

  // Filter options
  filterOptions = {
    transactionType: '',
    status: '',
    fromDate: null as any,
    toDate: null as any,
    transactionRef: '',
    transactionCategoryCode: null as any,
    transactionFeatureCode: null as any,
    senderWalletNo: null as any,
    receiverWalletNo: null as any,
    amount: null as any,
    userType: null as any
  };

  // Transaction details modal
  showTransactionDetailsModal = false;
  selectedTransaction: any = null;

  transactionTypes = [
    { label: 'All Types', value: '' },
    { label: 'Merchant Payment', value: 'Merchant Payment' },
    { label: 'Salary', value: 'Salary' },
    { label: 'Send Money', value: 'Send Money' },
    { label: 'Cash In', value: 'Cash In' },
    { label: 'Cash Out', value: 'Cash Out' },
    { label: 'Add Money', value: 'Add Money' }
  ];

  statusOptions = [
    { label: 'All Status', value: '' },
    { label: 'Transaction Successful', value: 'Transaction Successful' },
    { label: 'Transaction Failed', value: 'Transaction Failed' },
    { label: 'Transaction Pending', value: 'Transaction Pending' }
  ];

  // Additional properties for advanced filter
  transactionCategories: any[] = [
    { transactionCategoryName: 'All', transactionCategoryCode: null },
  ];
  transactionFeatures: any[] = [];
  userTypeList: any[] = [...USER_TYPE_LIST];

  private unsubscribe$ = new Subject<boolean>();

  constructor(
    private customerCareService: CustomerCareService,
    private alertService: AlertService,
    private commonService: CommonService,
    private chargeService: ChargeService,
    private transactionFeatureService: TransactionFeatureService
  ) { }

  ngOnInit(): void {
    this.getDropDowns();
    if (this.userIdentity) {
      this.loadTransactionHistory();
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next(true);
    this.unsubscribe$.complete();
  }

  loadTransactionHistory(event?: LazyLoadEvent): void {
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

          if (response && response.responseCode === 'S100000') {
            this.hasError = false;
            this.errorMessage = '';
            this.transactions = response.data?.data || [];
            this.totalRecords = response.data?.totalItems || 0;
          } else {
            this.hasError = true;
            this.errorMessage = response?.responseMessage || 'Failed to load transaction history';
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

  protected onFilter(op?: OverlayPanel, event?: Event): void {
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
    this.loadTransactionHistory();
    if (op) {
      op.hide();
    }

  }

  protected onReset(op?: OverlayPanel, event?: Event): void {
    this.filterOptions = {
      transactionType: '',
      status: '',
      fromDate: null,
      toDate: null,
      transactionRef: '',
      transactionCategoryCode: null,
      transactionFeatureCode: null,
      senderWalletNo: null,
      receiverWalletNo: null,
      amount: null,
      userType: null
    };
    this.pageNumber = 0;
    this.loadTransactionHistory();
    if (op) {
      op.hide();
    }

  }

  protected loadData(event: LazyLoadEvent): void {
    this.loadTransactionHistory(event);
  }

  getStatusClasses(status: string): string {
    switch (status?.toLowerCase()) {
      case 'transaction successful':
      case 'success':
      case 'successful':
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'transaction failed':
      case 'failed':
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'transaction pending':
      case 'pending':
      case 'processing':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  private getDropDowns() {
    forkJoin({
      categories: this.chargeService
        .getCategoryCodeDropDown()
        .pipe(catchError((error) => of(error))),
    }).subscribe((res: any) => {
      this.transactionCategories = [
        { transactionCategoryName: 'All', transactionCategoryCode: null },
        ...res.categories.data,
      ];
    });
  }

  getTransactionFeaturesByCategory(categoryCode: any) {
    if (categoryCode != null) {
      this.transactionFeatureService.queryByCategory(categoryCode).subscribe({
        next: (res: any) => {
          if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.transactionFeatures = [...res?.body?.data];
          } else {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
          }
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
    } else {
      this.transactionFeatures = [];
    }
  }

  onExport() {
    // Get all transaction data for export
    const exportParams = {
      page: 0,
      size: -1, // Get all records
      ...this.filterOptions
    };

    this.isDataLoading = true;
    this.customerCareService
      .getTransactionHistory(this.userIdentity, exportParams)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response: any) => {
          this.isDataLoading = false;
          if (response && response.responseCode === 'S100000') {
            this.exportToCSV(response.data?.data || []);
          } else {
            this.alertService.showErrorMessage('Failed to export transaction history');
          }
        },
        error: (error: any) => {
          this.isDataLoading = false;
          console.error('Export error:', error);
          this.alertService.showErrorMessage('Failed to export transaction history');
        }
      });
  }

  private exportToCSV(data: any[]) {
    if (!data || data.length === 0) {
      this.alertService.showErrorMessage('No data to export');
      return;
    }

    const csvContent = this.convertToCSV(data);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const file = new File(
      [blob],
      `Transaction History - ${this.userIdentity}.csv`,
      { type: 'text/csv;charset=utf-8;' }
    );
    saveAs(file);
  }

  private convertToCSV(data: any[]): string {
    const headers = [
      'Transaction Ref',
      'Feature',
      'Amount',
      'Status',
      'Date',
      'From',
      'To',
      'Charge',
      'Grand Total'
    ];

    const csvRows = [headers.join(',')];

    data.forEach(transaction => {
      const row = [
        `"${transaction.transactionRef || ''}"`,
        `"${transaction.transactionFeatureName || ''}"`,
        transaction.transactionAmount || 0,
        `"${transaction.transactionStatus || ''}"`,
        `"${transaction.transactionDate || transaction.transactionDateStr || ''}"`,
        `"${transaction.senderName || ''}"`,
        `"${transaction.toWalletAccount || ''}"`,
        transaction.charge || 0,
        transaction.grandTotal || 0
      ];
      csvRows.push(row.join(','));
    });

    return csvRows.join('\n');
  }

  viewTransactionDetails(transaction: any) {
    // Enhance transaction object with additional properties for display
    this.selectedTransaction = {
      ...transaction,
      // Map fields that might have different property names
      beforeBalance: transaction.beforeBalance || transaction.beforeTrxBalance,
      afterBalance: transaction.afterBalance || transaction.afterTrxBalance,
      initialisedAt: transaction.initialisedAt || transaction.transactionInitialised,
      approvedAt: transaction.approvedAt || transaction.transactionApproved,
      reason: transaction.reason || transaction.remarks || transaction.failureReason
    };
    this.showTransactionDetailsModal = true;
  }

  closeTransactionDetails() {
    this.showTransactionDetailsModal = false;
    this.selectedTransaction = null;
  }

  getParsedDynamicDetails(): any[] {
    if (!this.selectedTransaction?.dynamicDetails) {
      return [];
    }

    try {
      const dynamicDetailsArray = JSON.parse(this.selectedTransaction.dynamicDetails);
      return Array.isArray(dynamicDetailsArray) ? dynamicDetailsArray : [];
    } catch (error) {
      console.error('Error parsing dynamic details:', error);
      return [];
    }
  }

}
