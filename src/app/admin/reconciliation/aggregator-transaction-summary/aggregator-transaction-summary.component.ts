import { Component, OnInit } from '@angular/core';
import { ReconciliationService } from '../reconciliation.service';
import { AggregatorTransactionSummaryDTOList, AggregatorTransactionSummaryResponse, EuphoriaTransactionDataList } from './aggregator-trasaction-summary.interface';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { OverlayPanel } from 'primeng/overlaypanel';

@Component({
  selector: 'app-aggregator-transaction-summary',
  templateUrl: './aggregator-transaction-summary.component.html',
  styleUrls: ['./aggregator-transaction-summary.component.scss']
})
export class AggregatorTransactionSummaryComponent implements OnInit {

  aggregatorData: AggregatorTransactionSummaryDTOList[] = [];
  euphoriaData: EuphoriaTransactionDataList[] = [];
  comparisonData: any[] = [];

  queryModel: any = {};
  isResetting = false;

  formatNumberWithFourDecimals = formatNumberWithFourDecimals;

  chartData: any = {};
  chartOptions: any;

  constructor(private reconciliationService: ReconciliationService) {}

  ngOnInit(): void {
    this.getAggregatorTransactionSummary();
  }

  getAggregatorTransactionSummary() {
    this.reconciliationService.getTransactionSummary().subscribe({
      next: (res: AggregatorTransactionSummaryResponse) => {
        this.aggregatorData = res.data.aggregatorTransactionSummaryDTOList ?? [];
        this.euphoriaData = res.data.euphoriaTransactionDataList ?? []
        this.formatTransactionSummary();
      },
      error: () => {}
    });
  }

   onFilter(op: OverlayPanel, event: any) {
      event.preventDefault();
      if (
        this.queryModel.fromDate ||
        this.queryModel.toDate
      ) {
        this.getAggregatorTransactionSummary();
      }
      op.hide();
    }

    onReset(op: OverlayPanel, event: any) {
      event.preventDefault();
      this.isResetting = true;
      this.getAggregatorTransactionSummary();
      // if (this.dataTable) {
      //   this.dataTable.reset();
      // }
      this.isResetting = false;
      op.hide();
    }

  private formatTransactionSummary() {
    const map: any = {};

    this.aggregatorData.forEach(a => {
      map[a.transactionFeatureCode] = { name: a.transactionFeatureName, aggregator: a };
    });

    this.euphoriaData.map(e => {
      const code = e.billerFeatureCode;
      if (!code) {
        return;
      }

      if (!map[code]) {
        map[code] = { name: e.billerName, euphoria: e };
      } else {
        map[code].euphoria = e;
      }
    });

    this.comparisonData = Object.values(map);

    const labels = this.comparisonData.map((row: any) => row.name);

    // const buildChart = (aggKey: string, eupKey: string) => ({
    //   labels,
    //   datasets: [
    //     { label: 'Aggregator', data: this.comparisonData.map((r: any) => r.aggregator?.[aggKey] || 0) },
    //     { label: 'Euphoria', data: this.comparisonData.map((r: any) => r.euphoria?.[eupKey] || 0) }
    //   ]
    // });

    // this.chartData = {
    //   total: buildChart('totalAmount', 'totalAmount'),
    //   success: buildChart('successAmount', 'successAmount'),
    //   pending: buildChart('pendingAmount', 'pendingAmount'),
    //   failed: buildChart('failedAmount', 'failedAmount'),
    //   refund: buildChart('refundAmount', 'refundAmount'),
    //   unreconciled: buildChart('totalUnReconciledCount', 'refundAmount') // euphoria has no unreconciled
    // };


    //   this.chartOptions = {
    //     // indexAxis: 'y',
    //     responsive: true,
    //     maintainAspectRatio: false,
    //     aspectRatio: 0.5,
    //     plugins: {
    //       legend: {
    //         position: 'top'
    //       },
    //       tooltip: {
    //         mode: 'index',
    //         intersect: false
    //       }
    //     },
    //     scales: {
    //       x: {
    //         beginAtZero: true
    //       },
    //       y: {
    //         ticks: {
    //           autoSkip: false,
    //           maxRotation: 0
    //         }
    //       }
    //     }
    // };
  }
}
