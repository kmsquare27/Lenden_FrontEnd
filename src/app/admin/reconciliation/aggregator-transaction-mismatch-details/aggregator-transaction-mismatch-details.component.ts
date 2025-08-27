import { Component, OnInit } from '@angular/core';
import { DynamicDialogConfig } from 'primeng/dynamicdialog';

@Component({
  selector: 'app-aggregator-transaction-mismatch-details',
  templateUrl: './aggregator-transaction-mismatch-details.component.html',
  styleUrls: ['./aggregator-transaction-mismatch-details.component.scss']
})
export class AggregatorTransactionMismatchDetailsComponent implements OnInit {
    transaction: any;

    constructor(public dialogConfig: DynamicDialogConfig) {}

    ngOnInit(): void {
      if (this.dialogConfig.data) {
        this.transaction = this.dialogConfig.data.transaction;
      }
    }

}
