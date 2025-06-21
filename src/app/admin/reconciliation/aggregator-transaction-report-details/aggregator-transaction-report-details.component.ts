import { Component } from '@angular/core';
import { DynamicDialogConfig } from 'primeng/dynamicdialog';

@Component({
  selector: 'app-aggregator-transaction-report-details',
  templateUrl: './aggregator-transaction-report-details.component.html',
  styleUrls: ['./aggregator-transaction-report-details.component.scss'],
})
export class AggregatorTransactionReportDetailsComponent {
  constructor(public dialogConfig: DynamicDialogConfig) {}
}
