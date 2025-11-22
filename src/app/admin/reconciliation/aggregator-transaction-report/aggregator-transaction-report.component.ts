import { AfterViewInit, Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { differenceInDays, isAfter, parseISO, startOfToday } from 'date-fns';
import saveAs from 'file-saver';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { forkJoin, of, Subject } from 'rxjs';
import { catchError, finalize, takeUntil } from 'rxjs/operators';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterApplyEvent,
  AdvancedFilterField,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { DataTableConfig, DataTableEvent, DataTableLazyLoadEvent } from 'src/app/shared/models/data-table-config.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { ChargeService } from '../../charges-fees/charge.service';
import { TransactionFeatureService } from '../../transaction/transaction-feature/transaction-feature.service';
import { AggregatorTransactionReportDetailsComponent } from '../aggregator-transaction-report-details/aggregator-transaction-report-details.component';
import { IAggregatorReportFilter, RECONCILIATION_STATUS, TRANSACTION_STATUS } from '../reconciliation.model';
import { ReconciliationService } from '../reconciliation.service';

@Component({
  selector: 'app-aggregator-transaction-report',
  templateUrl: './aggregator-transaction-report.component.html',
  styleUrls: ['./aggregator-transaction-report.component.scss'],
  providers: [DialogService, DynamicDialogRef],
  standalone: false,
})
export class AggregatorTransactionReportComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;
  @ViewChild('journalLinkTemplate') journalLinkTemplate!: TemplateRef<any>;
  @ViewChild('billerInfoTemplate') billerInfoTemplate!: TemplateRef<any>;

  tableConfig!: DataTableConfig;
  queryModel: IAggregatorReportFilter = new IAggregatorReportFilter(0, 10);
  totalSize = 0;
  aggregatorTransactionReport: any[] = [];
  isLoading = false;
  isExporting = false;
  isRetrying = false;
  isRefunding = false;

  // Dropdown data
  transactionCategories: any[] = [{ transactionCategoryName: 'All', transactionCategoryCode: null }];
  transactionFeatures: any[] = [];
  transactionStatus: any[] = [...TRANSACTION_STATUS];
  reconciliationStatus: any[] = RECONCILIATION_STATUS;

  // Advanced filter
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};
  appliedFilters: { key: string; label: string; value: any }[] = [];

  // Dialog
  ref: DynamicDialogRef | undefined;

  // Utilities
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;

  // Custom templates for reusable data table
  customTemplates: { [key: string]: TemplateRef<any> } = {};

  private unsubscribe$ = new Subject<void>();

  constructor(
    private reconciliationService: ReconciliationService,
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private commonService: CommonService,
    private chargeService: ChargeService,
    protected transactionFeatureService: TransactionFeatureService,
    public dialogService: DialogService
  ) {}

  ngOnInit(): void {
    this.initializeTableConfig();
    this.getDropDowns();
    this.getAggregatorTransactionReport();
    this.queryModel.transactionCategoryCode = null;
  }

  ngAfterViewInit(): void {
    this.customTemplates = {
      journalLinkTemplate: this.journalLinkTemplate,
      billerInfoTemplate: this.billerInfoTemplate,
    };
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'aggregator-transaction-report-table',
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '80px',
          filterable: false,
        },
        {
          field: 'transactionRefNo',
          header: 'Transaction Ref',
          minWidth: '200px',
          copyable: true,
          truncate: true,
          truncateLength: 30,
          tooltipPosition: 'top',
          bodyClass: 'font-semibold',
          filterable: false,
        },
        {
          field: 'aggregatorRefId',
          header: 'Euphoria Ref',
          minWidth: '200px',
          copyable: true,
          truncate: true,
          truncateLength: 30,
          tooltipPosition: 'top',
          bodyClass: 'font-semibold',
          filterable: false,
        },
        {
          field: 'billerTransactionRefNo',
          header: 'Biller Transaction Ref',
          minWidth: '200px',
          copyable: true,
          truncate: true,
          truncateLength: 30,
          tooltipPosition: 'top',
          bodyClass: 'font-semibold',
          filterable: false,
        },
        {
          field: 'postSettlementJournalEntryRef',
          header: 'Journal Entry Ref',
          minWidth: '120px',
          dataType: 'custom',
          templateRef: 'journalLinkTemplate',
          filterable: false,
        },
        {
          field: 'walletAccount',
          header: 'Wallet Account',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'transactionCategoryName',
          header: 'Category Name',
          minWidth: '200px',
          truncate: true,
          truncateLength: 20,
          tooltipPosition: 'top',
          filterable: false,
        },
        {
          field: 'transactionFeatureName',
          header: 'Feature',
          minWidth: '200px',
          truncate: true,
          truncateLength: 20,
          tooltipPosition: 'top',
          filterable: false,
        },
        {
          field: 'billerType',
          header: 'Biller Type',
          minWidth: '120px',
          filterable: false,
        },
        {
          field: 'dynamicBillerId',
          header: 'Biller ID',
          minWidth: '120px',
          filterable: false,
        },
        {
          field: 'billerAdditionalInfo',
          header: 'Biller Additional Info',
          minWidth: '150px',
          dataType: 'custom',
          templateRef: 'billerInfoTemplate',
          filterable: false,
        },
        {
          field: 'billAmount',
          header: 'Bill Amount',
          minWidth: '120px',
          dataType: 'number',
          headerClass: 'text-right',
          bodyClass: 'text-right',
          filterable: false,
        },
        {
          field: 'serviceCharge',
          header: 'Service Charge',
          minWidth: '120px',
          dataType: 'number',
          headerClass: 'text-right',
          bodyClass: 'text-right',
          filterable: false,
        },
        {
          field: 'vat',
          header: 'Vat',
          minWidth: '120px',
          dataType: 'number',
          headerClass: 'text-right',
          bodyClass: 'text-right',
          filterable: false,
        },
        {
          field: 'totalAmount',
          header: 'Total Amount',
          minWidth: '120px',
          dataType: 'number',
          headerClass: 'text-right',
          bodyClass: 'text-right',
          filterable: false,
        },
        {
          field: 'distributorCommissionTotalAmount',
          header: 'Distributor Commission',
          minWidth: '120px',
          dataType: 'number',
          headerClass: 'text-right',
          bodyClass: 'text-right',
          filterable: false,
        },
        {
          field: 'agentCommissionTotalAmount',
          header: 'Agent Commission',
          minWidth: '120px',
          dataType: 'number',
          headerClass: 'text-right',
          bodyClass: 'text-right',
          filterable: false,
        },
        {
          field: 'transactionStatusStr',
          header: 'Transaction Status',
          minWidth: '155px',
          dataType: 'badge',
          badgeSeverityMap: {
            PENDING: 'info',
            SUCCESS: 'success',
            FAILED: 'danger',
          },
          badgeRounded: true,
          filterable: false,
        },
        {
          field: 'settlementStatusLabel',
          header: 'Settlement Status',
          minWidth: '155px',
          dataType: 'badge',
          badgeSeverityMap: {
            SETTLED: 'success',
            'NOT SETTLED': 'danger',
          },
          badgeRounded: true,
          filterable: false,
        },
        {
          field: 'isReconcileLabel',
          header: 'Reconciliation Status',
          minWidth: '155px',
          dataType: 'badge',
          badgeSeverityMap: {
            RECONCILED: 'success',
            'NOT RECONCILED': 'danger',
          },
          badgeRounded: true,
          filterable: false,
        },
        {
          field: 'transactionDate',
          header: 'Date',
          minWidth: '120px',
          dataType: 'date',
          dateDisplayMode: 'date-time',
          filterable: false,
        },
        {
          field: 'transactionRemarks',
          header: 'Remarks',
          minWidth: '200px',
          dataType: 'long-text',
          remarksShowEllipsis: true,
          remarksThreshold: 15,
          remarksButtonLabel: '',
          remarksPopoverTitle: 'Remarks',
          remarksButtonConfig: { severity: 'secondary', link: true },
          filterable: false,
        },
      ],
      features: {
        export: true,
        filter: true,
        showFilterChips: true,
        rowHover: true,
        frozenActionColumn: false,
      },
      dataKey: 'transactionRefNo',
      lazy: true,
      emptyMessage: 'No transaction records found.',
      card: {
        enabled: true,
        title: 'Aggregator Transaction Report',
      },
      pagination: {
        rows: this.queryModel.pageSize,
        rowsPerPageOptions: [10, 20, 30, 50, 100],
        showCurrentPageReport: true,
        currentPageReportTemplate: 'Showing {first} to {last} of {totalRecords} entries',
      },
    };
  }

  private getDropDowns(): void {
    forkJoin({
      categories: this.chargeService.getCategoryCodeDropDown().pipe(catchError((error) => of(error))),
    })
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((res: any) => {
        this.transactionCategories = [
          { transactionCategoryName: 'All', transactionCategoryCode: null },
          ...res.categories.data,
        ];
      });
  }

  getTransactionFeaturesByCategory(categoryCode: any): void {
    if (categoryCode != null) {
      this.transactionFeatureService
        .queryByCategory(categoryCode)
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe({
          next: (res: any) => {
            if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
              this.transactionFeatures = res.body.data ? [...res.body.data] : [];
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

  getAggregatorTransactionReport(): void {
    this.isLoading = true;
    this.reconciliationService
      .getAggregatorTransactionReport(this.queryModel)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.aggregatorTransactionReport = res.data.data.map((item: any, index: number) => ({
            ...item,
            rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
            billAmount: this.formatNumberWithFourDecimals(item.billAmount),
            serviceCharge: this.formatNumberWithFourDecimals(item.serviceCharge),
            vat: this.formatNumberWithFourDecimals(item.vat),
            totalAmount: this.formatNumberWithFourDecimals(item.totalAmount),
            distributorCommissionTotalAmount: this.formatNumberWithFourDecimals(item.distributorCommissionTotalAmount),
            agentCommissionTotalAmount: this.formatNumberWithFourDecimals(item.agentCommissionTotalAmount),
            settlementStatusLabel: item.settlementStatus ? 'SETTLED' : 'NOT SETTLED',
            isReconcileLabel: item.isReconcile ? 'RECONCILED' : 'NOT RECONCILED',
          }));
          this.isLoading = false;
        },
        error: (_err: any) => {
          this.isLoading = false;
          this.alertService.showErrorMessage('Error fetching aggregator transaction report');
        },
      });
  }

  protected loadData(event: DataTableLazyLoadEvent): void {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event as any, this.queryModel),
    };
    this.getAggregatorTransactionReport();
  }

  handleTableEvent(event: DataTableEvent): void {
    switch (event.type) {
      case 'lazyLoad': {
        const lazyEvent = event.event as DataTableLazyLoadEvent;
        this.loadData(lazyEvent);
        break;
      }

      case 'filter':
        this.toggleAdvancedFilter(event.event);
        break;

      case 'export':
        this.exportAggregatorTransactionReport();
        break;

      case 'filterRemove':
        if (event.filterKey) {
          const key = event.filterKey;
          if (key === 'fromDate' || key === 'toDate') {
            this.queryModel.fromDate = undefined;
            this.queryModel.toDate = undefined;
          } else {
            (this.queryModel as any)[key] = null;
          }
          if (this.advancedFilter) {
            this.advancedFilter.removeFilter(key);
          }
          this.queryModel.pageNumber = 0;
          this.getAggregatorTransactionReport();
        }
        break;

      case 'clearFilters':
        this.onAdvancedFilterReset();
        break;
    }
  }

  toggleAdvancedFilter(event: any): void {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        {
          key: 'billerid',
          label: 'Biller ID',
          type: 'text',
          placeholder: 'Filter by biller ID',
        },
        {
          key: 'fromWalletAccount',
          label: 'From Account',
          type: 'text',
          placeholder: 'Filter by account number',
        },
        {
          key: 'transactionRefNo',
          label: 'Transaction Ref',
          type: 'text',
          placeholder: 'Filter by transaction reference',
        },
        {
          key: 'transactionCategoryCode',
          label: 'Transaction Category',
          type: 'select',
          options: this.transactionCategories.map((cat) => ({
            label: cat.transactionCategoryName,
            value: cat.transactionCategoryCode,
          })),
        },
        {
          key: 'transactionFeatureCode',
          label: 'Transaction Feature',
          type: 'select',
          options: this.transactionFeatures.map((feat: any) => ({
            label: feat.transactionFeatureDescription,
            value: feat.transactionFeatureCode,
          })),
        },
        {
          key: 'transactionStatus',
          label: 'Transaction Status',
          type: 'select',
          options: this.transactionStatus,
        },
        {
          key: 'isReconcile',
          label: 'Reconciliation Status',
          type: 'select',
          options: this.reconciliationStatus,
        },
        {
          key: 'amount',
          label: 'Amount',
          type: 'number',
          placeholder: 'Filter by amount',
        },
        {
          key: 'dateRange',
          label: 'Date Range',
          type: 'dateRange',
          rangeKeys: { from: 'fromDate', to: 'toDate' },
        },
      ];

      this.initialFilterValues = {
        billerid: this.queryModel.billerid || null,
        fromWalletAccount: this.queryModel.fromWalletAccount || null,
        transactionRefNo: this.queryModel.transactionRefNo || null,
        transactionCategoryCode: this.queryModel.transactionCategoryCode || null,
        transactionFeatureCode: this.queryModel.transactionFeatureCode || null,
        transactionStatus: this.queryModel.transactionStatus || null,
        isReconcile: this.queryModel.isReconcile || null,
        amount: this.queryModel.amount || null,
        dateRange:
          this.queryModel.fromDate && this.queryModel.toDate
            ? [new Date(this.queryModel.fromDate), new Date(this.queryModel.toDate)]
            : null,
      };
    }
    this.advancedFilter.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent): void {
    const f = event.filters;

    const current = this.queryModel;
    this.queryModel = new IAggregatorReportFilter(current.pageNumber, current.pageSize);
    this.queryModel.billerid = f['billerid'] ?? null;
    this.queryModel.fromWalletAccount = f['fromWalletAccount'] ?? null;
    this.queryModel.transactionRefNo = f['transactionRefNo'] ?? null;
    this.queryModel.transactionCategoryCode = f['transactionCategoryCode'] ?? null;
    this.queryModel.transactionFeatureCode = f['transactionFeatureCode'] ?? null;
    this.queryModel.transactionStatus = f['transactionStatus'] ?? null;
    this.queryModel.isReconcile = f['isReconcile'] ?? null;
    this.queryModel.amount = f['amount'] ?? null;
    this.queryModel.fromDate = f['fromDate'] ? new Date(f['fromDate']).toISOString().split('T')[0] : undefined;
    this.queryModel.toDate = f['toDate'] ? new Date(f['toDate']).toISOString().split('T')[0] : undefined;
    this.queryModel.pageNumber = 0;
    this.getAggregatorTransactionReport();
  }

  onAdvancedFilterReset(): void {
    this.queryModel = new IAggregatorReportFilter(0, 10);
    this.queryModel.transactionCategoryCode = null;
    this.appliedFilters = [];
    if (this.advancedFilter) {
      this.advancedFilter.resetFilters();
    }
    this.getAggregatorTransactionReport();
  }

  exportAggregatorTransactionReport(): void {
    if (!this.queryModel.fromDate || !this.queryModel.toDate) {
      this.alertService.showCommonAlertMessage(
        'Please select both From Date and To Date to export the report.',
        'VALIDATION_ERROR'
      );
      return;
    }

    const fromDate = parseISO(this.queryModel.fromDate!);
    const toDate = parseISO(this.queryModel.toDate!);
    const today = startOfToday();

    if (isAfter(fromDate, today) || isAfter(toDate, today)) {
      this.alertService.showCommonAlertMessage(
        'Future dates are not allowed. Please select dates up to today.',
        'VALIDATION_ERROR'
      );
      return;
    }

    const daysDifference = differenceInDays(toDate, fromDate);
    const totalDays = daysDifference + 1;

    if (totalDays > 2) {
      this.alertService.showCommonAlertMessage(
        'Export is limited to a maximum of 2 days. Please select a smaller date range.',
        'VALIDATION_ERROR'
      );
      return;
    }

    this.isExporting = true;
    const originalPageSize = this.queryModel.pageSize;
    this.queryModel.pageSize = -1;

    this.reconciliationService
      .downloadAggregatorTransactionReport(this.queryModel)
      .pipe(
        finalize(() => {
          this.isExporting = false;
          this.queryModel.pageSize = originalPageSize;
        }),
        takeUntil(this.unsubscribe$)
      )
      .subscribe({
        next: (res: any) => {
          this.downloadFile(res);
          if (res.body.responseCode !== 'S100000') {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          }
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        },
      });
  }

  private downloadFile(res: any): void {
    const fileName = `Aggregator Transaction Report ${new Date().toISOString().split('T')[0]}`;
    const blob = new Blob([res], { type: 'application/xlsx' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/xlsx',
    });
    saveAs(file);
  }

  show(content: string, isRemarks = false): void {
    this.ref = this.dialogService.open(AggregatorTransactionReportDetailsComponent, {
      data: {
        content: content,
        isRemarks: isRemarks,
      },
      header: isRemarks ? 'Remarks' : 'Biller Additional Information',
      width: '600px',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
      maximizable: true,
    });
  }

  copy($event: any, str: string): void {
    let msg = str ? `Successfully Copied ${str}: ` : 'Successfully Copied: ';
    msg += $event.content;
    this.alertService.showSuccessMessage(msg, 'Success');
  }
}
