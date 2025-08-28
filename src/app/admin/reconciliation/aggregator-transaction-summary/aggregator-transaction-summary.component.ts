import { Component, OnInit } from '@angular/core';
import { ReconciliationService } from '../reconciliation.service';
import { AggregatorTransactionSummaryDTOList } from './aggregator-trasaction-summary.interface';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { Subject, takeUntil } from 'rxjs';
import { AlertService } from 'src/app/shared/services/alert.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { isAfter, addDays } from 'date-fns';
import { CommonService } from 'src/app/shared/services/common.service';

@Component({
  selector: 'app-aggregator-transaction-summary',
  templateUrl: './aggregator-transaction-summary.component.html',
  styleUrls: ['./aggregator-transaction-summary.component.scss'],
})
export class AggregatorTransactionSummaryComponent implements OnInit {
  summaryData: AggregatorTransactionSummaryDTOList[] = [];
  comparisonData: AggregatorTransactionSummaryDTOList[] = [];
  billerWiseSummary: any[] = [];

  queryModel: any = {};
  isResetting = false;

  formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  dateForm!: FormGroup;
  today: Date = new Date();
  maxTodate: Date = new Date();

  $unsubscribe = new Subject<boolean>();

  constructor(
    private reconciliationService: ReconciliationService,
    private alertService: AlertService,
    private fb: FormBuilder,
    private commonService: CommonService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  ngOnDestroy(): void {
    this.$unsubscribe.next(true);
    this.$unsubscribe.complete();
  }

  initializeForm() {
    this.dateForm = this.fb.group({
      fromDate: [null, Validators.required],
      toDate: [null, Validators.required],
    });
  }

  setMaxToDate() {
    const value = this.dateForm.get('fromDate')?.value;
    this.dateForm.get('toDate')?.setValue(null);

    if (!value) {
      return;
    }

    let nextSevenDays = addDays(value, 6);
    if (isAfter(nextSevenDays, new Date())) {
      nextSevenDays = new Date();
    }
    this.maxTodate = new Date(nextSevenDays);
  }

  onSearch(event: any) {
    event.preventDefault();

    if (this.dateForm.valid) {
      const fromDate = this.dateForm.get('fromDate')?.value;
      const toDate = this.dateForm.get('toDate')?.value;

      this.queryModel.fromDate = fromDate
        ? this.commonService.formatDate(fromDate)
        : null;
      this.queryModel.toDate = toDate
        ? this.commonService.formatDate(toDate)
        : null;

      this.getSummaryData();
    } else {
      this.alertService.showWarningMessage(
        'Please select both From Date and To Date'
      );
    }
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
              this.alertService.showResponseAlert('Warning', 'No records found in this date range');
            }
          } else {
            this.alertService.showErrorMessage('Failed to load data. ' + res?.responseMessage);
          }
        },
        error: () => {
          this.queryModel = { fromDate: null, toDate: null };
        },
      });
  }

  private prepareSummary() {
    this.billerWiseSummary = this.summaryData
      .sort((a, b) => {
        if (a.status === b.status) return 0;
        return a.status === 'Unreconciled' || a.status === 'Pending' ? -1 : 1;
      })
      .map((item: any) => {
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
          failedCount: (item.failedCount ?? 0) - (item.billerFailedCount ?? 0),
        };

        // const reconciled = Object.values(differences).every((d) => d === 0);

        return {
          billerName: item.transactionFeatureName ?? 'Unknown Biller',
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
          totalUnreconciledCount: item.totalUnReconciledCount,
        };
      });
  }
}
