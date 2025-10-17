import { Component, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import saveAs from 'file-saver';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { TableLazyLoadEvent } from 'primeng/table';
import { OverlayPanel } from 'primeng/overlaypanel';
import { forkJoin, of } from 'rxjs';
import { catchError, finalize } from 'rxjs/operators';
import { differenceInDays, isAfter, parseISO, startOfToday } from 'date-fns';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ChargeService } from '../../charges-fees/charge.service';
import { TransactionFeatureService } from '../../transaction/transaction-feature/transaction-feature.service';
import { AggregatorTransactionReportDetailsComponent } from '../aggregator-transaction-report-details/aggregator-transaction-report-details.component';
import {
  IAggregatorReportFilter,
  RECONCILIATION_STATUS,
  TRANSACTION_STATUS,
} from '../reconciliation.model';
import { ReconciliationService } from '../reconciliation.service';
@Component({
    selector: 'app-aggregator-transaction-report',
    templateUrl: './aggregator-transaction-report.component.html',
    styleUrls: ['./aggregator-transaction-report.component.scss'],
    providers: [DialogService, DynamicDialogRef],
    standalone: false
})
export class AggregatorTransactionReportComponent {
  @ViewChild('dataTable') dataTable: any;
  queryModel: IAggregatorReportFilter = new IAggregatorReportFilter(0, 10);
  totalSize: number = 0;
  aggregatorTransactionReport: any[] = [];
  isLoading: boolean = false;
  groupwiseSummary: any[] = [];
  transactionCategories: any[] | any = [
    { transactionCategoryName: 'All', transactionCategoryCode: null },
  ];
  transactionFeatures: any[] | any;
  transactionStatus: any[] | any = [...TRANSACTION_STATUS];
  reconciliationStatus: any[] | any = RECONCILIATION_STATUS;

  ref: DynamicDialogRef | undefined;
  isExporting: boolean = false;
  private isResetting = false;

  getAccountNo(transaction: any): string | undefined {
    try {
      if (!transaction?.billerAdditionalInfo) return undefined;
      const info =
        typeof transaction.billerAdditionalInfo === 'string'
          ? JSON.parse(transaction.billerAdditionalInfo)
          : transaction.billerAdditionalInfo;

      // Try to get from billerAdditionalInfo
      if (info?.bllr_inf?.bllr_accno) return info.bllr_inf.bllr_accno;
      if (info?.accountNo) return info.accountNo;

      // Try to parse from requestObject if available
      if (transaction.requestObject) {
        const requestObj =
          typeof transaction.requestObject === 'string'
            ? JSON.parse(transaction.requestObject)
            : transaction.requestObject;

        if (requestObj?.billPaymentRequest?.bllr_accno) {
          return requestObj.billPaymentRequest.bllr_accno;
        }
      }

      return undefined;
    } catch (e) {
      return undefined;
    }
  }

  getMeterNo(transaction: any): string | undefined {
    try {
      if (!transaction?.billerAdditionalInfo) return undefined;
      const info =
        typeof transaction.billerAdditionalInfo === 'string'
          ? JSON.parse(transaction.billerAdditionalInfo)
          : transaction.billerAdditionalInfo;

      // Try to get from billerAdditionalInfo
      if (info?.meterNo) return info.meterNo;
      if (info?.bllr_inf?.bll_no) return info.bllr_inf.bll_no;

      return undefined;
    } catch (e) {
      return undefined;
    }
  }
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  displayData!: string;
  remarksDetails!: string;
  isRetrying: boolean = false;
  isRefunding: boolean = false;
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

  ngOnInit() {
    this.getDropDowns();
    this.getAggregatorTransactionReport();
    this.queryModel.transactionCategoryCode = null;
  }

  copy($event: any, str: string) {
    let msg = str ? `Successfully Copied ${str}: ` : 'Successfully Copied: ';
    msg += $event.content;
    this.alertService.showSuccessMessage(msg, 'Success');
  }

  exportAggregatorTransactionReport() {
    if (!this.queryModel.fromDate || !this.queryModel.toDate) {
      this.alertService.showCommonAlertMessage(
        'Please select both From Date and To Date to export the report.',
        'VALIDATION_ERROR'
      );
      return;
    }

    const fromDate = parseISO(this.queryModel.fromDate);
    const toDate = parseISO(this.queryModel.toDate);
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
        })
      )
      .subscribe({
        next: (res: any) => {
          this.downloadFile(res);
          if (res.body.responseCode !== 'S100000') {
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
  show(content: string, isRemarks = false) {
    this.ref = this.dialogService.open(
      AggregatorTransactionReportDetailsComponent,
      {
        data: {
          content: content,
          isRemarks: isRemarks,
        },
        header: isRemarks ? 'Remarks' : 'Biller Additional Information',
        width: '600px',
        contentStyle: { overflow: 'auto' },
        baseZIndex: 10000,
        maximizable: true,
      }
    );
  }

  getAggregatorTransactionReport() {
    this.reconciliationService
      .getAggregatorTransactionReport(this.queryModel)
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.aggregatorTransactionReport = [...res.data.data];
          // this.calculateGroupwiseSummary();
        },
        error: (err: any) => {
          this.alertService.showErrorMessage(
            'Error fetching aggregator transaction report'
          );
        },
      });
  }

  loadData(event: TableLazyLoadEvent) {
    // Skip if we're in the middle of a reset operation
    if (this.isResetting) {
      return;
    }

    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getAggregatorTransactionReport();
  }

  onFilter(op: OverlayPanel, event: any) {
    event.preventDefault();
    if (
      this.queryModel.transactionRefNo ||
      this.queryModel.isReconcile !== null ||
      this.queryModel.fromDate ||
      this.queryModel.toDate ||
      this.queryModel.fromWalletAccount ||
      this.queryModel.transactionCategoryCode ||
      this.queryModel.transactionFeatureCode ||
      this.queryModel.transactionStatus ||
      this.queryModel.amount
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      if (this.dataTable) {
        this.dataTable.first = 0;
      }
      this.getAggregatorTransactionReport();
    }
    op.hide();
  }

  onReset(op: OverlayPanel, event: any) {
    event.preventDefault();
    this.isResetting = true;
    this.queryModel = new IAggregatorReportFilter(0, 10);
    this.getAggregatorTransactionReport();
    if (this.dataTable) {
      this.dataTable.reset();
    }
    this.isResetting = false;
    op.hide();
  }

  downloadFile(res: any) {
    const fileName = `Aggregator Transaction Report ${
      new Date().toISOString().split('T')[0]
    }`;
    const blob = new Blob([res], { type: 'application/xlsx' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/xlsx',
    });
    saveAs(file);
  }

  getBooleanStatusClass(status: boolean | null): string {
    if (status === null || status === undefined) {
      return '';
    }
    return status
      ? 'px-2 py-1 text-sm rounded-full text-white bg-success'
      : 'px-2 py-1 text-sm rounded-full text-white bg-danger';
  }

  getTransactionStatusClass(status: string | null): string {
    let sts = '';
    switch (status) {
      case 'PENDING':
        sts = 'px-2 py-1 text-sm rounded-full text-white bg-primary';
        break;
      case 'SUCCESS':
        sts = 'px-2 py-1 text-sm rounded-full text-white bg-success';
        break;
      case 'FAILED':
        sts = 'px-2 py-1 text-sm rounded-full text-white bg-danger';
        break;

      default:
        sts = 'px-2 py-1 text-sm rounded-full text-white bg-gray-500';
        break;
    }

    return sts;
  }

  retryTransaction(transactionRefNo: string) {
    if (this.isRetrying) return;

    this.isRetrying = true;
    const payload = {
      transactionRefNo,
      statusEnum: 'SUCCESS ',
    };
    this.remarksDetails = 'Retry transaction';
    this.displayData = JSON.stringify(payload);

    this.reconciliationService
      .updateTransactionStatus(payload, this.displayData, this.remarksDetails)
      .subscribe({
        next: (res: any) => {
          if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
          } else {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
          }
          this.getAggregatorTransactionReport();
        },
        complete: () => {
          this.isRetrying = false;
        },
      });
  }

  refundTransaction(transactionRefNo: string) {
    if (this.isRefunding) return;

    this.isRefunding = true;
    const payload = {
      transactionRefNo,
      statusEnum: 'FAILED',
    };
    this.remarksDetails = 'Refund transaction';
    this.displayData = JSON.stringify(payload);

    this.reconciliationService
      .updateTransactionStatus(payload, this.displayData, this.remarksDetails)
      .subscribe({
        next: (res: any) => {
          if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showSuccessMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
          } else {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
          }
          this.getAggregatorTransactionReport(); // Refresh the data
        },
        complete: () => {
          this.isRefunding = false;
        },
      });
  }
}
