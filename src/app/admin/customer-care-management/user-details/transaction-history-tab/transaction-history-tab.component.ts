import { Component, Input, OnInit, OnDestroy, ViewChild, ChangeDetectorRef } from '@angular/core';
import { Subject, takeUntil, forkJoin, of, catchError } from 'rxjs';
import { CustomerCareService } from '../../customer-care.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { Table } from 'primeng/table';
import { CommonService } from 'src/app/shared/services/common.service';
import { ChargeService } from 'src/app/admin/charges-fees/charge.service';
import { TransactionFeatureService } from 'src/app/admin/transaction/transaction-feature/transaction-feature.service';
import { USER_TYPE_LIST, TRANSACTION_STATUS } from 'src/app/shared/common/common.constant';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { QueryModel } from 'src/app/shared/common/query.model';
import * as saveAs from 'file-saver';

const ITEMS_PER_PAGE = 10;

class TransactionHistoryFilter extends QueryModel {
  fromDate?: any | null = null;
  toDate?: any | null = null;
  transactionCategoryCode?: any | null = null;
  transactionFeatureCode?: any | null = null;
  senderWalletNo?: any | null = null;
  receiverWalletNo?: any | null = null;
  amount?: any | null = null;
  userType?: any | null = null;
  transactionRefNo?: string | null = null;
  transactionStatus?: string | null = null;

  constructor(pageNo: number = 0, size: number = ITEMS_PER_PAGE) {
    super(pageNo, size);
  }
}

@Component({
  selector: 'app-transaction-history-tab',
  templateUrl: './transaction-history-tab.component.html',
  styleUrls: ['./transaction-history-tab.component.scss']
})
export class TransactionHistoryTabComponent implements OnInit, OnDestroy {
  @Input() userIdentity: string = '';
  @Input() isLoading: boolean = false;
  @ViewChild('dataTable') dataTable!: Table;

  transactions: any[] = [];
  totalRecords: number = 0;
  pageSize: number = ITEMS_PER_PAGE;

  isDataLoading: boolean = false;
  hasError: boolean = false;
  errorMessage: string = '';
  private isResetting = false; // Add this flag like aggregator component

  // Query model for filtering and pagination
  queryModel: TransactionHistoryFilter = new TransactionHistoryFilter();

  // Transaction details modal
  showTransactionDetailsModal = false;
  selectedTransaction: any = null;

  dropdownItems: any[] = [...TRANSACTION_STATUS];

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
    private transactionFeatureService: TransactionFeatureService,
    private cdr: ChangeDetectorRef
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



  loadTransactionHistory(): void {
    if (!this.userIdentity) {
      return;
    }

    this.isDataLoading = true;
    this.hasError = false;
    this.errorMessage = '';

    // Clean query model by removing null/empty values
    const queryParams = this.cleanQueryModel();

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
            // No need to sync pagination - table is always rendered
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



  private hasFilterValues(): boolean {
    return !!(this.queryModel.fromDate ||
              this.queryModel.toDate ||
              this.queryModel.transactionCategoryCode ||
              this.queryModel.transactionFeatureCode ||
              this.queryModel.senderWalletNo?.toString().trim() ||
              this.queryModel.receiverWalletNo?.toString().trim() ||
              this.queryModel.amount?.toString().trim() ||
              this.queryModel.userType ||
              this.queryModel.transactionRefNo?.trim() ||
              this.queryModel.transactionStatus);
  }

  onFieldChange(event: string, field: keyof TransactionHistoryFilter) {
    (this.queryModel as any)[field] = event.trim();

    if (!(this.queryModel[field] as string)) {
      (this.queryModel as any)[field] = null;
    }
  }

  private cleanQueryModel(): any {
    const cleaned: any = {
      pageNumber: this.queryModel.pageNumber, // API expects 0-based pageNumber (no conversion needed)
      pageSize: this.queryModel.pageSize,
      sortBy: this.queryModel.sortBy,
      sortOrder: this.queryModel.sortOrder
    };

    if (this.queryModel.fromDate) {
      cleaned.fromDate = this.queryModel.fromDate;
    }

    if (this.queryModel.toDate) {
      cleaned.toDate = this.queryModel.toDate;
    }

    if (this.queryModel.transactionCategoryCode) {
      cleaned.transactionCategoryCode = this.queryModel.transactionCategoryCode;
    }

    if (this.queryModel.transactionFeatureCode) {
      cleaned.transactionFeatureCode = this.queryModel.transactionFeatureCode;
    }

    if (this.queryModel.senderWalletNo?.toString().trim()) {
      cleaned.senderWalletNo = this.queryModel.senderWalletNo;
    }

    if (this.queryModel.receiverWalletNo?.toString().trim()) {
      cleaned.receiverWalletNo = this.queryModel.receiverWalletNo;
    }

    if (this.queryModel.amount?.toString().trim()) {
      cleaned.amount = this.queryModel.amount;
    }

    if (this.queryModel.userType) {
      cleaned.userType = this.queryModel.userType;
    }

    if (this.queryModel.transactionRefNo?.trim()) {
      cleaned.transactionRefNo = this.queryModel.transactionRefNo.trim();
    }

    if (this.queryModel.transactionStatus) {
      cleaned.transactionStatus = this.queryModel.transactionStatus;
    }

    return cleaned;
  }

  protected onFilter(op?: OverlayPanel, event?: Event): void {
    if (!this.hasFilterValues()) {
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

    this.loadTransactionHistory();
    if (op) {
      op.hide();
    }
  }

  protected onReset(op?: OverlayPanel, event?: Event): void {
    if (!this.hasFilterValues()) {
      this.alertService.showWarningMessage('No filters are applied to reset.');
      return;
    }

    // Follow aggregator component pattern
    this.isResetting = true;
    this.queryModel = new TransactionHistoryFilter();
    this.loadTransactionHistory();

    if (this.dataTable) {
      this.dataTable.reset();
    }

    this.isResetting = false;
    if (op) {
      op.hide();
    }
  }

  protected loadData(event: LazyLoadEvent): void {
    // Skip if we're in the middle of a reset operation (like aggregator component)
    if (this.isResetting) {
      return;
    }

    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };

    this.loadTransactionHistory();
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

  // onExport() {
  //   // Get all transaction data for export
  //   const baseParams = this.cleanQueryModel();
  //   const exportParams = {
  //     ...baseParams,
  //     page: 1, // Start from page 1 for export
  //     size: -1, // Get all records
  //   };

  //   this.isDataLoading = true;
  //   this.customerCareService
  //     .getTransactionHistory(this.userIdentity, exportParams)
  //     .pipe(takeUntil(this.unsubscribe$))
  //     .subscribe({
  //       next: (response: any) => {
  //         this.isDataLoading = false;
  //         if (response && response.responseCode === 'S100000') {
  //           this.exportToCSV(response.data?.data || []);
  //         } else {
  //           this.alertService.showErrorMessage('Failed to export transaction history');
  //         }
  //       },
  //       error: (error: any) => {
  //         this.isDataLoading = false;
  //         console.error('Export error:', error);
  //         this.alertService.showErrorMessage('Failed to export transaction history');
  //       }
  //     });
  // }

  // private exportToCSV(data: any[]) {
  //   if (!data || data.length === 0) {
  //     this.alertService.showErrorMessage('No data to export');
  //     return;
  //   }

  //   const csvContent = this.convertToCSV(data);
  //   const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  //   const file = new File(
  //     [blob],
  //     `Transaction History - ${this.userIdentity}.csv`,
  //     { type: 'text/csv;charset=utf-8;' }
  //   );
  //   saveAs(file);
  // }

  // private convertToCSV(data: any[]): string {
  //   const headers = [
  //     'Transaction Ref',
  //     'Feature',
  //     'Amount',
  //     'Status',
  //     'Date',
  //     'From',
  //     'To',
  //     'Charge',
  //     'Grand Total'
  //   ];

  //   const csvRows = [headers.join(',')];

  //   data.forEach(transaction => {
  //     const row = [
  //       `"${transaction.transactionRef || ''}"`,
  //       `"${transaction.transactionFeatureName || ''}"`,
  //       transaction.transactionAmount || 0,
  //       `"${transaction.transactionStatus || ''}"`,
  //       `"${transaction.transactionDate || transaction.transactionDateStr || ''}"`,
  //       `"${transaction.senderName || ''}"`,
  //       `"${transaction.toWalletAccount || ''}"`,
  //       transaction.charge || 0,
  //       transaction.grandTotal || 0
  //     ];
  //     csvRows.push(row.join(','));
  //   });

  //   return csvRows.join('\n');
  // }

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
