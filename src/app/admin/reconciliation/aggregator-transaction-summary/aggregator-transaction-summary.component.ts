import { Component, OnInit } from '@angular/core';
import { ReconciliationService } from '../reconciliation.service';
import { AggregatorTransactionSummaryDTOList } from './aggregator-trasaction-summary.interface';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { Subject, takeUntil } from 'rxjs';
import { AlertService } from 'src/app/shared/services/alert.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { isAfter, addDays, format } from 'date-fns';
import saveAs from 'file-saver';
import { ConfirmationService } from 'primeng/api';

const MAX_DATE_RANGE = 30;

@Component({
    selector: 'app-aggregator-transaction-summary',
    templateUrl: './aggregator-transaction-summary.component.html',
    styleUrls: ['./aggregator-transaction-summary.component.scss'],
    providers: [ConfirmationService],
    standalone: false
})
export class AggregatorTransactionSummaryComponent implements OnInit {
  summaryData: AggregatorTransactionSummaryDTOList[] = [];
  comparisonData: AggregatorTransactionSummaryDTOList[] = [];
  billerWiseSummary: { [key: string]: any[] } = {};

  queryModel: any = {};
  isResetting = false;
  copiedItems: { [key: string]: boolean } = {};
  private timeouts: { [key: string]: any } = {};

  formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  dateForm!: FormGroup;
  today: Date = new Date();
  maxTodate: Date = new Date();
  minTodate: Date = new Date();
  $unsubscribe = new Subject<boolean>();

  constructor(
    private reconciliationService: ReconciliationService,
    private alertService: AlertService,
    private fb: FormBuilder,
    private confirmationService: ConfirmationService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  ngOnDestroy(): void {
    this.$unsubscribe.next(true);
    this.$unsubscribe.complete();

    Object.values(this.timeouts).forEach((timeout) => {
      clearTimeout(timeout);
    });
    this.timeouts = {};
  }

  initializeForm() {
    this.dateForm = this.fb.group({
      fromDate: [null, Validators.required],
      toDate: [null, Validators.required],
    });
  }

  showCopiedMessage(billerKey: string) {
    if (this.timeouts[billerKey]) {
      clearTimeout(this.timeouts[billerKey]);
    }

    this.copiedItems[billerKey] = true;
    this.timeouts[billerKey] = setTimeout(() => {
      this.copiedItems[billerKey] = false;
      delete this.timeouts[billerKey];
    }, 900);
  }

  setMinMaxToDate() {
    const value = this.dateForm.get('fromDate')?.value;
    this.dateForm.get('toDate')?.setValue(null);

    if (!value) {
      return;
    }

    let nextNumberDays = addDays(value, MAX_DATE_RANGE);
    if (isAfter(nextNumberDays, new Date())) {
      nextNumberDays = new Date();
    }
    this.maxTodate = new Date(nextNumberDays);
    this.minTodate = new Date(value);
  }

  setDays(dayCount: number) {
    const today = new Date();
    const startDate = addDays(today, -dayCount);
    this.dateForm.get('fromDate')?.setValue(startDate);
    this.dateForm.get('toDate')?.setValue(today);
  }

  resetCalenders() {
    this.queryModel.fromDate = null;
    this.queryModel.toDate = null;
    this.dateForm.reset();
  }

  onSearch(event: any) {
    event.preventDefault();

    if (this.dateForm.valid) {
      const fromDate = this.dateForm.get('fromDate')?.value;
      const toDate = this.dateForm.get('toDate')?.value;

      this.queryModel.fromDate = fromDate
        ? format(fromDate, 'yyyy-MM-dd')
        : null;
      this.queryModel.toDate = toDate ? format(toDate, 'yyyy-MM-dd') : null;

      this.getSummaryData();
    } else {
      this.alertService.showWarningMessage(
        'Please select both From Date and To Date'
      );
    }
  }

  getSummaryData() {
    this.reconciliationService
      .getTransactionSummary(this.queryModel.fromDate, this.queryModel.toDate)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res: any) => {
          if (res.responseCode === 'S100000') {
            this.summaryData = res.data ?? [];
            this.prepareSummary();

            if (this.summaryData.length == 0) {
              this.alertService.showResponseAlert(
                'Warning',
                'No records found in this date range'
              );
            }
          } else {
            this.alertService.showErrorMessage(
              'Failed to load data. ' + res?.responseMessage
            );
          }
        },
        error: (err) => {
          this.queryModel = { fromDate: null, toDate: null };

          this.alertService.showErrorMessage(
            'Failed to load data. ' + err?.responseMessage
          );
        },
      });
  }

  onDownloadSummary(event: any) {
    event.preventDefault();
    if (!this.dateForm.valid) {
      this.alertService.showWarningMessage(
        'Please select both From Date and To Date'
      );
      return;
    }
    const fromDate = this.dateForm.get('fromDate')?.value;
    const toDate = this.dateForm.get('toDate')?.value;

    this.queryModel.fromDate = fromDate ? format(fromDate, 'yyyy-MM-dd') : null;
    this.queryModel.toDate = toDate ? format(toDate, 'yyyy-MM-dd') : null;

    this.reconciliationService.downloadSummaryData(this.queryModel).subscribe({
      next: (res: any) => {
        this.downloadFile(res);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  onTrigger(event: any, date?: string, featureCode?: string) {
    event.preventDefault();

    if (!this.dateForm.valid) {
      this.alertService.showWarningMessage(
        'Please select both From Date and To Date'
      );
      return;
    }

    this.confirmationService.confirm({
      message: 'Are you sure that you want to proceed?',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.triggerReconciliation(date, featureCode);
      },
      reject: () => {},
    });
  }

  private triggerReconciliation(date?: string, featureCode?: string) {
    if (date && featureCode) {
      this.queryModel.fromDate = date;
      this.queryModel.toDate = date;
      this.queryModel.featureCode = featureCode;
    } else {
      const fromDate = this.dateForm.get('fromDate')?.value;
      const toDate = this.dateForm.get('toDate')?.value;

      this.queryModel.fromDate = fromDate
        ? format(fromDate, 'yyyy-MM-dd')
        : null;
      this.queryModel.toDate = toDate ? format(toDate, 'yyyy-MM-dd') : null;
    }

    this.reconciliationService
      .triggerSummaryData(this.queryModel)
      .subscribe({
        next: (res: any) => {
          if (res.responseCode == 'S100000') {
            this.alertService.showCommonAlertMessage(
              res.data || res.responseMessage,
              res.responseCode
            );

            this.getSummaryData();
            return;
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

  private downloadFile(res: any) {
    const fileName = `Aggregator Transaction Summary ${format(
      new Date(),
      'yyyy-MM-dd'
    )}`;
    const blob = new Blob([res], { type: 'application/xlsx' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/xlsx',
    });
    saveAs(file);
  }

  navigateToMismatch(date: string, featureCode: string) {
    // const formattedDate = format(new Date(date), 'yyyy-MM-dd');

    // this.router.navigate(['/admin/reconciliation/aggregator-transaction-mismatch'], {
    //   queryParams: {
    //     date: formattedDate,
    //     featureCode: featureCode
    //   }
    // });

    const formattedDate = format(new Date(date), 'yyyy-MM-dd');
    const baseUrl = window.location.origin;
    const url = `${baseUrl}/admin/reconciliation/aggregator-transaction-mismatch?date=${formattedDate}&featureCode=${featureCode}`;

    window.open(url, '_blank');
  }

  private prepareSummary() {
    const statusOrder: Record<string, number> = {
      Unreconciled: 1,
      Pending: 2,
      Processing: 3,
      Reconciled: 4,
    };

    const featureCodes = Array.from(
      new Set(
        this.summaryData
          .filter((item) => item.transactionFeatureName)
          .map((item) => item.transactionFeatureCode)
      )
    ).sort();

    // console.log(featureCodes);
    const featureWiseItems: {
      [key: string]: {
        billerName: string | null;
        telecash: {
          totalAmount: number | null;
          successAmount: number | null;
          pendingAmount: number | null;
          failedAmount: number | null;
          totalCount: number | null;
          successCount: number | null;
          pendingCount: number | null;
          failedCount: number | null;
        };
        euphoria: {
          totalAmount: number | null;
          successAmount: number | null;
          pendingAmount: number | null;
          failedAmount: number | null;
          totalCount: number | null;
          successCount: number | null;
          pendingCount: number | null;
          failedCount: number | null;
        };
        difference: {
          totalAmount: number;
          successAmount: number;
          pendingAmount: number;
          failedAmount: number;
          totalCount: number;
          successCount: number;
          pendingCount: number;
          failedCount: number;
        };
        status: string;
        reconciliationDate: string;
        totalUnreconciledCount: number | null;
      }[];
    } = {};

    featureCodes.forEach((code: string | null) => {
      const items = this.summaryData.filter(
        (item) => item.transactionFeatureCode === code
      );
      if (!code) {
        return;
      }

      featureWiseItems[code] = items
        .sort((a, b) => {
          const dateA = new Date(a.reconciliationDate).getTime();
          const dateB = new Date(b.reconciliationDate).getTime();
          // if (dateA !== dateB) {
          return dateB - dateA;
          // }
          // if (a.status === b.status) return 0;
          // return statusOrder[a.status] - statusOrder[b.status];
        })
        .map((item: AggregatorTransactionSummaryDTOList) => {
          const differences = {
            totalAmount: (item.totalAmount ?? 0) - (item.billerBillAmount ?? 0),
            successAmount:
              (item.successAmount ?? 0) - (item.billerSuccessAmount ?? 0),
            pendingAmount:
              (item.pendingAmount ?? 0) - (item.billerPendingAmount ?? 0),
            failedAmount:
              (item.failedAmount ?? 0) - (item.billerFailedAmount ?? 0),
            totalCount: (item.totalCount ?? 0) - (item.billerTotalCount ?? 0),
            successCount:
              (item.successCount ?? 0) - (item.billerSuccessCount ?? 0),
            pendingCount:
              (item.pendingCount ?? 0) - (item.billerPendingCount ?? 0),
            failedCount:
              (item.failedCount ?? 0) - (item.billerFailedCount ?? 0),
          };

          return {
            billerName: item.transactionFeatureName,
            telecash: {
              totalAmount: item.totalAmount,
              successAmount: item.successAmount,
              pendingAmount: item.pendingAmount,
              failedAmount: item.failedAmount,
              totalCount: item.totalCount,
              successCount: item.successCount,
              pendingCount: item.pendingCount,
              failedCount: item.failedCount,
            },
            euphoria: {
              totalAmount: item.billerBillAmount,
              successAmount: item.billerSuccessAmount,
              pendingAmount: item.billerPendingAmount,
              failedAmount: item.billerFailedAmount,
              totalCount: item.billerTotalCount,
              successCount: item.billerSuccessCount,
              pendingCount: item.billerPendingCount,
              failedCount: item.billerFailedCount,
            },
            difference: differences,
            status: item.status,
            reconciliationDate: item.reconciliationDate,
            totalUnreconciledCount: item.totalUnReconciledCount,
            noOfMismatcheTransaction: item.numberOfMismatchTransaction,
          };
        });
    });

    this.billerWiseSummary = featureWiseItems;
  }
}
