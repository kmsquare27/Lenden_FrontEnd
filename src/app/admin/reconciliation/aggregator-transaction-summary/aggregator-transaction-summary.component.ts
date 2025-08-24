import { Component, OnInit } from '@angular/core';
import { ReconciliationService } from '../reconciliation.service';
import {
  AggregatorTransactionSummaryDTOList,
  AggregatorTransactionSummaryResponse,
} from './aggregator-trasaction-summary.interface';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { OverlayPanel } from 'primeng/overlaypanel';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-aggregator-transaction-summary',
  templateUrl: './aggregator-transaction-summary.component.html',
  styleUrls: ['./aggregator-transaction-summary.component.scss'],
})
export class AggregatorTransactionSummaryComponent implements OnInit {
  summaryData: AggregatorTransactionSummaryDTOList[] = [];
  comparisonData: AggregatorTransactionSummaryDTOList[] = [];

  queryModel: any = {};
  isResetting = false;

  formatNumberWithFourDecimals = formatNumberWithFourDecimals;

  chartData: any = {};
  chartOptions: any;

  $unsubscribe = new Subject<boolean>();

  constructor(private reconciliationService: ReconciliationService) {}

  ngOnInit(): void {
    // this.getAggregatorTransactionSummary();
  }

  ngOnDestroy(): void {
    this.$unsubscribe.next(true);
    this.$unsubscribe.complete();
  }

  // getAggregatorTransactionSummary() {
  //   this.reconciliationService
  //     .getTransactionSummary()
  //     .pipe(takeUntil(this.$unsubscribe))
  //     .subscribe({
  //       next: (res: any) => {
  //         this.summaryData =
  //           (res.data
  //             .aggregatorTransactionSummaryDTOList as AggregatorTransactionSummaryDTOList[]) ??
  //           [];
  //         // this.euphoriaData = res.data.euphoriaTransactionDataList ?? []
  //         this.formatTransactionSummary();
  //       },
  //       error: () => {},
  //     });
  // }

  // onFilter(op: OverlayPanel, event: any) {
  //   event.preventDefault();
  //   if (this.queryModel.fromDate || this.queryModel.toDate) {
  //     this.getAggregatorTransactionSummary();
  //   }
  //   op.hide();
  // }

  // onReset(op: OverlayPanel, event: any) {
  //   event.preventDefault();
  //   this.isResetting = true;
  //   this.getAggregatorTransactionSummary();
  //   // if (this.dataTable) {
  //   //   this.dataTable.reset();
  //   // }
  //   this.isResetting = false;
  //   op.hide();
  // }

  getDateWiseSummary($event: any) {
    $event.preventDefault();
    // console.log(this.queryModel);

    if (this.queryModel.fromDate && this.queryModel.toDate) {
      this.reconciliationService
        .getTransactionSummary(this.queryModel.fromDate, this.queryModel.toDate)
        .pipe(takeUntil(this.$unsubscribe))
        .subscribe({
          next: (res: any) => {
            this.summaryData =
              res.data.aggregatorTransactionSummaryDTOList ?? [];
            this.formatTransactionSummary();
          },
          error: () => {
            this.queryModel = { fromDate: null, toDate: null};
          },
        });
    }

  }

  private formatTransactionSummary() {
    const map: any = {};

    this.summaryData.map((a) => {
      if (!a.transactionFeatureCode) {
        return;
      }

      map[a.transactionFeatureCode] = {
        name: a.transactionFeatureName,
        aggregator: a,
      };
    });

    this.comparisonData = Object.values(map);

    // const labels = this.comparisonData.map((row: any) => row.name);

    // const buildChart = (aggKey: string, eupKey: string) => ({
    //   labels,
    //   datasets: [
    //     {
    //       label: 'Aggregator',
    //       data: this.comparisonData.map(
    //         (r: any) => r.aggregator?.[aggKey] || 0
    //       ),
    //     },
    //     {
    //       label: 'Euphoria',
    //       data: this.comparisonData.map(
    //         (r: any) => r.aggregator?.[eupKey] || 0
    //       ),
    //     },
    //   ],
    // });

    // this.chartData = {
    //   total: buildChart('totalAmount', 'billAmount'),
    //   success: buildChart('successAmount', 'billerSuccessAmount'),
    //   pending: buildChart('pendingAmount', 'billerPendingAmount'),
    //   failed: buildChart('failedAmount', 'billerFailedAmount'),
    // };

    // this.chartOptions = {
    //   // indexAxis: 'y',
    //   responsive: true,
    //   maintainAspectRatio: false,
    //   aspectRatio: 0.5,
    //   plugins: {
    //     legend: {
    //       position: 'top',
    //     },
    //     tooltip: {
    //       mode: 'index',
    //       intersect: false,
    //     },
    //   },
    //   scales: {
    //     x: {
    //       beginAtZero: true,
    //     },
    //     y: {
    //       ticks: {
    //         autoSkip: false,
    //         maxRotation: 0,
    //       },
    //     },
    //   },
    // };
  }
}
