import { Component, OnInit } from '@angular/core';
import * as saveAs from 'file-saver';
import {
  DialogService,
  DynamicDialogRef
} from 'primeng/dynamicdialog';
import { catchError, forkJoin, of } from 'rxjs';
import { ChargeService } from 'src/app/admin/charges-fees/charge.service';
import {
  formatNumberWithFourDecimals,
  TRANSACTION_STATUS,
  USER_TYPE_LIST,
} from 'src/app/shared/common/common.constant';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { GenerateReportService } from 'src/app/shared/services/generate-report.service';
import { TransactionFeatureService } from '../../transaction-feature/transaction-feature.service';
import { DynamicDetailsPopupComponent } from '../transaction-details-popup/transaction-details-popup.component';
import { CursorPageResponse, ITransaction, TransactionFilter } from '../transaction-monitor.models';
import { TransactionService } from '../transaction.service';

@Component({
  selector: 'app-transaction-list',
  templateUrl: './transaction-list.component.html',
  styleUrls: ['./transaction-list.component.scss'],
  providers: [DialogService, DynamicDialogRef],
})
export class TransactionListComponent implements OnInit {
  ref: DynamicDialogRef | undefined;
  queryModel: TransactionFilter = new TransactionFilter(0, 10);
  transactionList: ITransaction[] = [];
  dropdownItems: any[] = [...TRANSACTION_STATUS];
  userTypeList: any[] = [...USER_TYPE_LIST];
  transactionCategories: any[] | any = [
    { transactionCategoryName: 'All', transactionCategoryCode: null },
  ];
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  transactionFeatures: any[] | any;
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  reportDefinition: any = null;
  filterRangeInDays: number = 7;

  // Cursor pagination properties
  currentCursor: string | null = null;
  prevCursor: string | null = null;
  nextCursor: string | null = null;
  pageSize: number = 50;
  pageSizeOptions: number[] = [50, 100, 150, 200];

  constructor(
    private transactionService: TransactionService,
    private chargeService: ChargeService,
    protected transactionFeatureService: TransactionFeatureService,
    private commonService: CommonService,
    private alertService: AlertService,
    public dialogService: DialogService,
    public ref2: DynamicDialogRef,
    private generateReportService: GenerateReportService
  ) { }

  ngOnInit(): void {
    this.getDropDowns();
    this.userTypeList = [...USER_TYPE_LIST];
    this.queryModel.transactionCategoryCode = null;
    this.loadDynamicReportDefinition();
    // Initialize cursor pagination
    this.currentCursor = null;
    this.queryModel.cursor = null;
    this.queryModel.forward = true;
    // Load initial transaction data
    this.getTransactionHistory();
  }

  loadDynamicReportDefinition() {
    this.generateReportService
      .getDynamicReportDefinition('R-USER-TRANSACTION-HISTORY')
      .subscribe({
        next: (res: any) => {
          // console.log('Dynamic Report Response for R-USER-TRANSACTION-HISTORY:', res);
          const defs = Array.isArray(res?.data) ? res.data : [];
          const def = defs.find(
            (d: any) => d.reportCode === 'R-USER-TRANSACTION-HISTORY'
          );
          if (def) {
            this.reportDefinition = def;
            if (def.filterRangeInDays) {
              this.filterRangeInDays = def.filterRangeInDays;
            }
            // console.log('Report Definition:', this.reportDefinition);
            // console.log('Filter Range In Days:', this.filterRangeInDays);
          }
        },
        error: (err: any) => {
          console.error('Dynamic Report Error:', err);
        },
      });
  }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  onFieldChange(event: string, field: keyof TransactionFilter) {
    (this.queryModel as Partial<TransactionFilter>)[field] = event.trim();

    if (!(this.queryModel[field] as string)) {
      (this.queryModel as Partial<TransactionFilter>)[field] = null;
    }
  }

  private getDropDowns() {
    forkJoin({
      categories: this.chargeService
        .getCategoryCodeDropDown()
        .pipe(catchError((error) => of(error))),
      // features: this.chargeService.getFeatureCodeDropDown().pipe(catchError(error => of(error))),
    }).subscribe((res: any) => {
      console.log(res);
      this.transactionCategories = [
        { transactionCategoryName: 'All', transactionCategoryCode: null },
        ...res.categories.data,
      ];
      // this.transactionFeatures = [...res.features.data];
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

  getTransactionHistory() {
    if (this.queryModel.transactionCategoryCode === 'All')
      this.queryModel.transactionCategoryCode = '';

    // Set cursor, forward direction, and pageSize
    this.queryModel.cursor = this.currentCursor || null;
    this.queryModel.forward = this.queryModel.forward !== undefined ? this.queryModel.forward : true;
    this.queryModel.pageSize = this.pageSize;

    this.transactionService.getTransactionList(this.queryModel).subscribe({
      next: (res: any) => {
        console.log(res);
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          const pageData: CursorPageResponse<ITransaction> = res.data;

          // Handle null or undefined data
          if (pageData && pageData.data) {
            this.transactionList = Array.isArray(pageData.data) ? [...pageData.data] : [];
          } else {
            this.transactionList = [];
          }

          // Update pagination properties only if they exist
          if (pageData) {
            this.pageSize = pageData.pageSize || this.pageSize;
            this.prevCursor = pageData.prevCursor || null;
            this.nextCursor = pageData.nextCursor || null;
          } else {
            // Reset pagination if no data
            this.prevCursor = null;
            this.nextCursor = null;
          }
        } else {
          // Clear data on error
          this.transactionList = [];
          this.prevCursor = null;
          this.nextCursor = null;
          this.alertService.showAlertMessage(
            res.responseCode,
            res.responseMessage
          );
        }
      },
      error: (err: any) => {
        // Clear data on error
        this.transactionList = [];
        this.prevCursor = null;
        this.nextCursor = null;
        this.alertService.showErrorMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  show(content: string, trxRef: string) {
    const dynamicDetailsArray = JSON.parse(content);
    const grandTotalIndex = dynamicDetailsArray.findIndex(
      (item: any) => item.level === 'Grand Total Amount'
    );

    if (grandTotalIndex !== -1) {
      const grandTotalItem = dynamicDetailsArray[grandTotalIndex];
      if (
        grandTotalItem.value &&
        typeof grandTotalItem.value === 'string' &&
        grandTotalItem.value.includes('E')
      ) {
        grandTotalItem.value = parseFloat(grandTotalItem.value).toString();
      }
    }

    this.ref = this.dialogService.open(DynamicDetailsPopupComponent, {
      data: {
        trxRef,
        content: dynamicDetailsArray,
      },
      header: 'Dynamic Details - ' + trxRef,
      width: '60%',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
      maximizable: true,
    });
  }

  navigateToNext() {
    if (this.nextCursor) {
      this.queryModel.forward = true;
      this.currentCursor = this.nextCursor;
      this.getTransactionHistory();
    }
  }

  navigateToPrevious() {
    if (this.prevCursor) {
      this.queryModel.forward = false;
      this.currentCursor = this.prevCursor;
      this.getTransactionHistory();
    }
  }

  canNavigateNext(): boolean {
    return this.nextCursor !== null && this.nextCursor !== undefined;
  }

  canNavigatePrevious(): boolean {
    return this.prevCursor !== null && this.prevCursor !== undefined;
  }

  onPageSizeChange() {
    // Reset cursor pagination when page size changes
    this.currentCursor = null;
    this.prevCursor = null;
    this.nextCursor = null;
    this.queryModel.cursor = null;
    this.queryModel.forward = true;
    // Clear transaction list immediately for better UX
    this.transactionList = [];
    this.getTransactionHistory();
  }

  onFilter() {
    if (this.queryModel.fromDate && this.queryModel.toDate) {
      this.queryModel.fromDate = new Date(this.queryModel.fromDate);
      this.queryModel.toDate = new Date(this.queryModel.toDate);

      this.queryModel.fromDate = this.queryModel?.fromDate
        ? this.commonService
          .getUTCDate(this.queryModel.fromDate)
          .toISOString()
          .split('T')[0]
        : null;
      this.queryModel.toDate = this.queryModel?.toDate
        ? this.commonService
          .getUTCDate(this.queryModel.toDate)
          .toISOString()
          .split('T')[0]
        : null;
    }

    if (
      this.queryModel.userIdentity ||
      (this.queryModel.fromDate && this.queryModel.toDate) ||
      this.queryModel.transactionCategoryCode ||
      !this.queryModel.transactionCategoryCode ||
      this.queryModel.transactionCategoryName ||
      this.queryModel.senderWalletNo ||
      this.queryModel.receiverWalletNo ||
      this.queryModel.amount ||
      this.queryModel.userType ||
      this.queryModel.transactionRefNo ||
      this.queryModel.transactionStatus
    ) {
      // Reset cursor pagination when filtering
      this.currentCursor = null;
      this.prevCursor = null;
      this.nextCursor = null;
      this.queryModel.cursor = null;
      this.queryModel.forward = true;
      this.getTransactionHistory();
    }
  }

  onReset() {
    this.maxFromDate = new Date();
    this.maxToDate = new Date();

    // Reset all filter fields to null/undefined (matching initial state)
    this.queryModel.amount = null;
    this.queryModel.fromDate = null;
    this.queryModel.toDate = null;
    this.queryModel.transactionCategoryName = null;
    this.queryModel.transactionCategoryCode = null;
    this.queryModel.transactionFeatureCode = null;
    this.queryModel.transactionRefNo = null;
    this.queryModel.transactionStatus = null;
    this.queryModel.senderName = null;
    this.queryModel.receiverName = null;
    this.queryModel.senderWalletNo = null;
    this.queryModel.receiverWalletNo = null;
    this.queryModel.userIdentity = null;
    this.queryModel.userType = null;
    this.queryModel.receiverWalletAccount = null;

    // Reset cursor pagination
    this.currentCursor = null;
    this.prevCursor = null;
    this.nextCursor = null;
    this.queryModel.cursor = null;
    this.queryModel.forward = true;

    // Reset pageSize to default
    this.pageSize = 50;

    // Reset transaction features
    this.transactionFeatures = [];

    // Load fresh data (same as initial call)
    this.getTransactionHistory();
  }

  onExport() {
    const model = this.queryModel;
    model.pageNumber = 0;
    model.pageSize = -1;
    this.transactionService.exportTransactionHistory(model).subscribe({
      next: (res: any) => {
        console.log(res);
        this.downloadFile(res);
        this.queryModel.pageSize = 10;
      },
      error: (err: any) => {
        console.log(err);
      },
    });
  }

  downloadFile(res: any) {
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File(
      [blob],
      'Customer Transaction History Report' + '.xlsx',
      { type: 'application/vnd.ms.excel' }
    );
    saveAs(file);
  }

  formatTransactionDate(dateStr: string): string {
    if (!dateStr) return '';

    try {
      // Handle both ISO format and DD-MM-YYYY HH:mm:ss format
      let dateObj: Date;

      if (dateStr.includes('T')) {
        // ISO format: "2025-09-10T12:08:46.397+06:00"
        dateObj = new Date(dateStr);
      } else {
        // DD-MM-YYYY HH:mm:ss format: "10-09-2025 12:08:46"
        const [datePart, timePart] = dateStr.split(' ');
        const [day, month, year] = datePart.split('-').map(Number);
        const [hour, minute, second] = (timePart || '00:00:00')
          .split(':')
          .map(Number);
        dateObj = new Date(
          year,
          month - 1,
          day,
          hour || 0,
          minute || 0,
          second || 0
        );
      }

      // Check if date is valid
      if (isNaN(dateObj.getTime())) {
        return '';
      }

      // Format: "MMM d, y" (e.g., "Sep 10, 2025")
      return dateObj.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        timeZone: 'Asia/Dhaka',
      });
    } catch (error) {
      console.error('Error formatting date:', dateStr, error);
      return '';
    }
  }

  formatTransactionTime(dateStr: string): string {
    if (!dateStr) return '';

    try {
      // Handle both ISO format and DD-MM-YYYY HH:mm:ss format
      let dateObj: Date;

      if (dateStr.includes('T')) {
        // ISO format: "2025-09-10T12:08:46.397+06:00"
        dateObj = new Date(dateStr);
      } else {
        // DD-MM-YYYY HH:mm:ss format: "10-09-2025 12:08:46"
        const [datePart, timePart] = dateStr.split(' ');
        const [day, month, year] = datePart.split('-').map(Number);
        const [hour, minute, second] = (timePart || '00:00:00')
          .split(':')
          .map(Number);
        dateObj = new Date(
          year,
          month - 1,
          day,
          hour || 0,
          minute || 0,
          second || 0
        );
      }

      // Check if date is valid
      if (isNaN(dateObj.getTime())) {
        return '';
      }

      // Format: "h:mm a" (e.g., "12:08 PM")
      return dateObj.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
        timeZone: 'Asia/Dhaka',
      });
    } catch (error) {
      console.error('Error formatting time:', dateStr, error);
      return '';
    }
  }
}
