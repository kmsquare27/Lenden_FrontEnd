import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-transaction-history-tab',
  templateUrl: './transaction-history-tab.component.html',
  styleUrls: ['./transaction-history-tab.component.scss']
})
export class TransactionHistoryTabComponent {
  @Input() userDetails: any = {};

  constructor() { }
}
