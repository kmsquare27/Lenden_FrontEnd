import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import saveAs from 'file-saver';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { Subject, takeUntil, forkJoin, of, catchError } from 'rxjs';
import { ChargeService } from 'src/app/admin/charges-fees/charge.service';
import {
  formatNumberWithFourDecimals,
  TRANSACTION_STATUS,
  USER_TYPE_LIST,
} from 'src/app/shared/common/common.constant';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterApplyEvent,
  AdvancedFilterField,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { DataTableConfig, DataTableEvent } from 'src/app/shared/models/data-table-config.model';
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
  standalone: false,
})
export class TransactionListComponent implements OnInit, OnDestroy {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  // Table configuration
  tableConfig!: DataTableConfig;
  queryModel: TransactionFilter = new TransactionFilter(0, 10);
  transactionList: ITransaction[] = [];
  totalSize = 0;
  loading = false;

  // Advanced filter
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};

  // Dropdown data
  ref: DynamicDialogRef | undefined;
  dropdownItems: any[] = [...TRANSACTION_STATUS];
  userTypeList: any[] = [...USER_TYPE_LIST];
  transactionCategories: any[] | any = [{ transactionCategoryName: 'All', transactionCategoryCode: null }];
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

  // Memory management
  private $unsubscribe = new Subject<void>();

  constructor(
    private transactionService: TransactionService,
    private chargeService: ChargeService,
    protected transactionFeatureService: TransactionFeatureService,
    private commonService: CommonService,
    private alertService: AlertService,
    public dialogService: DialogService,
    public ref2: DynamicDialogRef,
    private generateReportService: GenerateReportService,
    public router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.initializeTableConfig();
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

  ngOnDestroy(): void {
    this.$unsubscribe.next();
    this.$unsubscribe.complete();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'transaction-list-table',
      columns: [
        { field: 'rowIndex', header: 'SL', width: '70px', filterable: false },
        { field: 'userIdentity', header: 'Wallet No.', minWidth: '120px', filterable: false, copyable: true },
        {
          field: 'transactionRef',
          header: 'Transaction Reference',
          minWidth: '180px',
          filterable: false,
          copyable: true,
          truncate: true,
          truncateLength: 25,
        },
        {
          field: 'journalEntryRef',
          header: 'Journal Entry Reference',
          minWidth: '180px',
          filterable: false,
          copyable: true,
          truncate: true,
          truncateLength: 25,
        },
        { field: 'transactionFeatureName', header: 'Feature', minWidth: '150px', filterable: false },
        { field: 'senderName', header: 'Sender', minWidth: '150px', filterable: false },
        { field: 'fromWalletAccount', header: 'Sender Account', minWidth: '130px', filterable: false },
        { field: 'receiverName', header: 'Receiver', minWidth: '150px', filterable: false },
        {
          field: 'transactionStatus',
          header: 'Status',
          width: '120px',
          dataType: 'badge',
          badgeSeverityMap: {
            SUCCESS: 'success',
            PENDING: 'warn',
            FAILED: 'danger',
            REVERSED: 'secondary',
          },
          badgeRounded: true,
          filterable: false,
        },
        {
          field: 'transactionAmountFormatted',
          header: 'Amount',
          width: '130px',
          bodyClass: 'text-right',
          filterable: false,
        },
        {
          field: 'chargeFormatted',
          header: 'Charge',
          width: '110px',
          bodyClass: 'text-right',
          filterable: false,
        },
        {
          field: 'grandTotalFormatted',
          header: 'Grand Total',
          width: '130px',
          bodyClass: 'text-right',
          filterable: false,
        },
        { field: 'chargeBearer', header: 'Charge Bearer', minWidth: '130px', filterable: false },
        {
          field: 'isReversedLabel',
          header: 'Trnx. Type',
          width: '120px',
          dataType: 'badge',
          badgeSeverityMap: {
            Reversed: 'warn',
            Success: 'success',
          },
          badgeRounded: true,
          filterable: false,
        },
        {
          field: 'transactionDate',
          header: 'Date',
          minWidth: '170px',
          dataType: 'date',
          dateDisplayMode: 'date-time',
          filterable: false,
        },
      ],
      features: {
        filter: true,
        showFilterChips: true,
        create: false,
        rowHover: true,
        frozenActionColumn: true,
        alignFrozenActionColumn: 'right',
        pagination: false, // Disable built-in pagination - using custom cursor pagination below table
      },
      actions: [
        {
          id: 'view',
          label: 'View Details',
          icon: 'pi pi-eye',
          severity: 'secondary',
          variant: 'text',
          showLabel: false,
        },
      ],
      dataKey: 'transactionRef',
      lazy: false, // Disable lazy loading - cursor pagination managed manually
      emptyMessage: 'No transactions found.',
      card: {
        enabled: true,
        title: 'Customer Transaction History',
      },
    };
  }

  handleTableEvent(event: DataTableEvent): void {
    switch (event.type) {
      case 'action':
        if (event.action === 'view') {
          this.router.navigate(['/admin/transaction-monitor/details', event.data.transactionRef]);
        }
        break;

      case 'filter':
        this.toggleAdvancedFilter(event.event);
        break;

      case 'filterRemove':
        if (event.filterKey) {
          this.handleFilterRemove(event.filterKey);
        }
        break;

      case 'clearFilters':
        this.queryModel = new TransactionFilter(0, this.pageSize);
        this.currentCursor = null;
        this.prevCursor = null;
        this.nextCursor = null;
        this.queryModel.cursor = null;
        this.queryModel.forward = true;
        if (this.advancedFilter) {
          this.advancedFilter.resetFilters();
        }
        this.getTransactionHistory();
        break;
    }
  }

  private handleFilterRemove(key: string): void {
    // Handle date range collapse
    if (key === 'fromDate') {
      this.queryModel.fromDate = null;
      this.queryModel.toDate = null;
    } else if (key in this.queryModel) {
      (this.queryModel as any)[key] = null;
    }

    this.advancedFilter.removeFilter(key);
    this.currentCursor = null;
    this.prevCursor = null;
    this.nextCursor = null;
    this.queryModel.cursor = null;
    this.queryModel.forward = true;
    this.getTransactionHistory();
  }

  toggleAdvancedFilter(event: any): void {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        {
          key: 'userIdentity',
          label: 'Wallet No.',
          type: 'text',
          placeholder: 'Enter wallet number',
        },
        {
          key: 'dateRange',
          label: 'Date Range',
          type: 'dateRange',
          rangeKeys: { from: 'fromDate', to: 'toDate' },
        },
        {
          key: 'transactionCategoryCode',
          label: 'Transaction Category',
          type: 'select',
          placeholder: 'All',
          options: this.transactionCategories.map((cat: any) => ({
            label: cat.transactionCategoryName,
            value: cat.transactionCategoryCode,
          })),
        },
        {
          key: 'transactionFeatureCode',
          label: 'Transaction Feature',
          type: 'select',
          placeholder: 'Select feature',
          options: this.transactionFeatures || [],
        },
        {
          key: 'senderWalletNo',
          label: 'Sender',
          type: 'text',
          placeholder: 'Enter sender wallet',
        },
        {
          key: 'receiverWalletNo',
          label: 'Receiver',
          type: 'text',
          placeholder: 'Enter receiver wallet',
        },
        {
          key: 'transactionRefNo',
          label: 'Transaction Reference No',
          type: 'text',
          placeholder: 'Enter transaction reference',
        },
        {
          key: 'amount',
          label: 'Transaction Amount',
          type: 'number',
          placeholder: 'Enter amount',
        },
        {
          key: 'transactionStatus',
          label: 'Status',
          type: 'select',
          placeholder: 'Select transaction status',
          options: this.dropdownItems,
        },
        {
          key: 'userType',
          label: 'User Type',
          type: 'select',
          placeholder: 'Select User Type',
          options: this.userTypeList,
        },
      ];

      this.initialFilterValues = {
        userIdentity: this.queryModel.userIdentity || null,
        fromDate: this.queryModel.fromDate ? new Date(this.queryModel.fromDate) : null,
        toDate: this.queryModel.toDate ? new Date(this.queryModel.toDate) : null,
        transactionCategoryCode: this.queryModel.transactionCategoryCode || null,
        transactionFeatureCode: this.queryModel.transactionFeatureCode || null,
        senderWalletNo: this.queryModel.senderWalletNo || null,
        receiverWalletNo: this.queryModel.receiverWalletNo || null,
        transactionRefNo: this.queryModel.transactionRefNo || null,
        amount: this.queryModel.amount || null,
        transactionStatus: this.queryModel.transactionStatus || null,
        userType: this.queryModel.userType || null,
      };
    }
    this.advancedFilter?.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent): void {
    const f = event.filters;

    // Map all filter fields
    this.queryModel.userIdentity = f['userIdentity'] ?? null;
    this.queryModel.fromDate = f['fromDate'] ?? null;
    this.queryModel.toDate = f['toDate'] ?? null;
    this.queryModel.transactionCategoryCode = f['transactionCategoryCode'] ?? null;
    this.queryModel.transactionFeatureCode = f['transactionFeatureCode'] ?? null;
    this.queryModel.senderWalletNo = f['senderWalletNo'] ?? null;
    this.queryModel.receiverWalletNo = f['receiverWalletNo'] ?? null;
    this.queryModel.transactionRefNo = f['transactionRefNo'] ?? null;
    this.queryModel.amount = f['amount'] ?? null;
    this.queryModel.transactionStatus = f['transactionStatus'] ?? null;
    this.queryModel.userType = f['userType'] ?? null;

    // Reset cursor pagination when filtering
    this.currentCursor = null;
    this.prevCursor = null;
    this.nextCursor = null;
    this.queryModel.cursor = null;
    this.queryModel.forward = true;

    this.getTransactionHistory();
  }

  onAdvancedFilterReset(): void {
    this.queryModel = new TransactionFilter(0, this.pageSize);
    this.currentCursor = null;
    this.prevCursor = null;
    this.nextCursor = null;
    this.queryModel.cursor = null;
    this.queryModel.forward = true;
    if (this.advancedFilter) {
      this.advancedFilter.resetFilters();
    }
    this.getTransactionHistory();
  }

  loadDynamicReportDefinition() {
    this.generateReportService
      .getDynamicReportDefinition('R-USER-TRANSACTION-HISTORY')
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res: any) => {
          const defs = Array.isArray(res?.data) ? res.data : [];
          const def = defs.find((d: any) => d.reportCode === 'R-USER-TRANSACTION-HISTORY');
          if (def) {
            this.reportDefinition = def;
            if (def.filterRangeInDays) {
              this.filterRangeInDays = def.filterRangeInDays;
            }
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
      categories: this.chargeService.getCategoryCodeDropDown().pipe(catchError((error) => of(error))),
    })
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe((res: any) => {
        this.transactionCategories = [
          { transactionCategoryName: 'All', transactionCategoryCode: null },
          ...res.categories.data,
        ];
      });
  }

  getTransactionFeaturesByCategory(categoryCode: any) {
    if (categoryCode != null) {
      this.transactionFeatureService
        .queryByCategory(categoryCode)
        .pipe(takeUntil(this.$unsubscribe))
        .subscribe({
          next: (res: any) => {
            if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
              // eslint-disable-next-line no-unsafe-optional-chaining
              this.transactionFeatures = [...res?.body?.data];
            } else {
              this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
            }
          },
          error: (err: any) => {
            this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
          },
        });
    } else {
      this.transactionFeatures = [];
    }
  }

  getTransactionHistory() {
    if (this.queryModel.transactionCategoryCode === 'All') this.queryModel.transactionCategoryCode = '';

    // Set cursor, forward direction, and pageSize
    this.queryModel.cursor = this.currentCursor || null;
    this.queryModel.forward = this.queryModel.forward !== undefined ? this.queryModel.forward : true;
    this.queryModel.pageSize = this.pageSize;

    this.loading = true;
    this.transactionService
      .getTransactionList(this.queryModel)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res: any) => {
          this.loading = false;
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            const pageData: CursorPageResponse<ITransaction> = res.data;

            // Handle null or undefined data
            if (pageData && pageData.data) {
              // Transform data for display
              this.transactionList = Array.isArray(pageData.data)
                ? pageData.data.map((item: any, index: number) => ({
                    ...item,
                    rowIndex: index + 1,
                    transactionAmountFormatted: formatNumberWithFourDecimals(item.transactionAmount),
                    chargeFormatted: formatNumberWithFourDecimals(item.charge),
                    grandTotalFormatted: formatNumberWithFourDecimals(item.grandTotal),
                    isReversedLabel: item.isReversed ? 'Reversed' : 'Success',
                  }))
                : [];
            } else {
              this.transactionList = [];
            }

            // Update pagination properties only if they exist
            if (pageData) {
              this.pageSize = pageData.pageSize || this.pageSize;
              this.prevCursor = pageData.prevCursor || null;
              this.nextCursor = pageData.nextCursor || null;
              this.totalSize = this.transactionList.length; // For display purposes
            } else {
              // Reset pagination if no data
              this.prevCursor = null;
              this.nextCursor = null;
              this.totalSize = 0;
            }
          } else {
            // Clear data on error
            this.transactionList = [];
            this.prevCursor = null;
            this.nextCursor = null;
            this.totalSize = 0;
            this.alertService.showAlertMessage(res.responseCode, res.responseMessage);
          }
        },
        error: (err: any) => {
          this.loading = false;
          // Clear data on error
          this.transactionList = [];
          this.prevCursor = null;
          this.nextCursor = null;
          this.totalSize = 0;
          this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
        },
      });
  }

  show(content: string, trxRef: string) {
    const dynamicDetailsArray = JSON.parse(content);
    const grandTotalIndex = dynamicDetailsArray.findIndex((item: any) => item.level === 'Grand Total Amount');

    if (grandTotalIndex !== -1) {
      const grandTotalItem = dynamicDetailsArray[grandTotalIndex];
      if (grandTotalItem.value && typeof grandTotalItem.value === 'string' && grandTotalItem.value.includes('E')) {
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
        ? this.commonService.getUTCDate(this.queryModel.fromDate).toISOString().split('T')[0]
        : null;
      this.queryModel.toDate = this.queryModel?.toDate
        ? this.commonService.getUTCDate(this.queryModel.toDate).toISOString().split('T')[0]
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
    this.transactionService
      .exportTransactionHistory(model)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res: any) => {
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
    const file = new File([blob], 'Customer Transaction History Report' + '.xlsx', {
      type: 'application/vnd.ms.excel',
    });
    saveAs(file);
  }

  formatTransactionDate(dateStr: string): string {
    if (!dateStr) return '';

    try {
      let dateObj: Date;

      if (dateStr.includes('T')) {
        dateObj = new Date(dateStr);
      } else {
        const [datePart, timePart] = dateStr.split(' ');
        const [day, month, year] = datePart.split('-').map(Number);
        const [hour, minute, second] = (timePart || '00:00:00').split(':').map(Number);
        dateObj = new Date(year, month - 1, day, hour || 0, minute || 0, second || 0);
      }

      if (isNaN(dateObj.getTime())) {
        return '';
      }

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
      let dateObj: Date;

      if (dateStr.includes('T')) {
        dateObj = new Date(dateStr);
      } else {
        const [datePart, timePart] = dateStr.split(' ');
        const [day, month, year] = datePart.split('-').map(Number);
        const [hour, minute, second] = (timePart || '00:00:00').split(':').map(Number);
        dateObj = new Date(year, month - 1, day, hour || 0, minute || 0, second || 0);
      }

      if (isNaN(dateObj.getTime())) {
        return '';
      }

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
