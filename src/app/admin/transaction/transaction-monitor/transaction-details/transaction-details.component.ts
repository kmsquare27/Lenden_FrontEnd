import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';

import { ITransaction } from '../transaction-monitor.models';
import { TransactionService } from '../transaction.service';

@Component({
  selector: 'app-transaction-details',
  templateUrl: './transaction-details.component.html',
  styleUrls: ['./transaction-details.component.scss'],
  standalone: false,
})
export class TransactionDetailsComponent implements OnInit {
  transactionDetails: ITransaction | any;
  isResolving: boolean = false;
  displayData: any;
  remarksDetails: any;
  showRequestObject: boolean = false;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;

  constructor(
    private activatedRoute: ActivatedRoute,
    private location: Location,
    private transactionService: TransactionService
  ) {}

  ngOnInit(): void {
    const id = this.activatedRoute?.snapshot?.params['id'];
    if (id) {
      this.getDetails(id);
    }
  }

  getDetails(id: string) {
    this.transactionService.getTransactionDetails(id).subscribe({
      next: (res: any) => {
        this.transactionDetails = res.data;
      },
      error: (_err: any) => {
        // Handle error silently
      },
    });
  }

  formatNumberWithCommas(value: number): string {
    if (!value && value !== 0) return '0';
    return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  formatRequestObject(requestObj: string): string {
    try {
      const parsed = JSON.parse(requestObj);
      return JSON.stringify(parsed, null, 2);
    } catch {
      return requestObj;
    }
  }
}
