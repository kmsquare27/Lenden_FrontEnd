import { Component, OnInit } from '@angular/core';
import { ReconciliationService } from '../reconciliation.service';

@Component({
  selector: 'app-aggregator-transaction-summary',
  templateUrl: './aggregator-transaction-summary.component.html',
  styleUrls: ['./aggregator-transaction-summary.component.scss']
})
export class AggregatorTransactionSummaryComponent implements OnInit {

  constructor(private reconciliationService: ReconciliationService) {}

  ngOnInit(): void {
    this.reconciliationService.getTransactionSummary().subscribe({
      next: (res) => {},
      error: () => {}
    });
  }

}
