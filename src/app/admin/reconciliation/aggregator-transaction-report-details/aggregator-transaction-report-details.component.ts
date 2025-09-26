import { Component, OnInit } from '@angular/core';
import { DynamicDialogConfig } from 'primeng/dynamicdialog';

@Component({
    selector: 'app-aggregator-transaction-report-details',
    templateUrl: './aggregator-transaction-report-details.component.html',
    styleUrls: ['./aggregator-transaction-report-details.component.scss'],
    standalone: false
})
export class AggregatorTransactionReportDetailsComponent implements OnInit {
  aggregatorDetails!: Record<string, any>;
  isRemarks = false;
  remarks = '';

  constructor(public dialogConfig: DynamicDialogConfig) {}

  ngOnInit(): void {
    if (this.dialogConfig.data) {
      this.isRemarks = this.dialogConfig.data.isRemarks;

      if (!this.isRemarks) {
        this.aggregatorDetails = JSON.parse(this.dialogConfig.data.content);
      } else {
        this.remarks = this.dialogConfig.data.content;
      }
    }
  }
}
