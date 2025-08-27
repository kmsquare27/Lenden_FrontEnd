import { Component, OnInit } from '@angular/core';
import { ReconciliationService } from '../reconciliation.service';
import { AggregatorTransactionSummaryDTOList } from './aggregator-trasaction-summary.interface';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { Subject, takeUntil } from 'rxjs';
import { AlertService } from 'src/app/shared/services/alert.service';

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

  chartData: any = {};
  chartOptions: any;

  $unsubscribe = new Subject<boolean>();

  constructor(
    private reconciliationService: ReconciliationService,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {}

  ngOnDestroy(): void {
    this.$unsubscribe.next(true);
    this.$unsubscribe.complete();
  }

  getDateWiseSummary($event: any) {
    $event.preventDefault();

    if (this.queryModel.fromDate && this.queryModel.toDate) {
      this.reconciliationService
        .getTransactionSummary(this.queryModel.fromDate, this.queryModel.toDate)
        .pipe(takeUntil(this.$unsubscribe))
        .subscribe({
          next: (res: any) => {
            if (res.responseCode === 'S100000') {
              this.summaryData = res.data ?? [];
              this.prepareSummary();
            } else {
              this.alertService.showErrorMessage('Failed to load agents');
            }
          },
          error: () => {
            this.queryModel = { fromDate: null, toDate: null };
          },
        });
    }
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
