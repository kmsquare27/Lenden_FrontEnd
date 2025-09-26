import { Component, OnInit } from '@angular/core';
import { ITransaction } from '../../../transaction/transaction-monitor/transaction-monitor.models';
import { ActivatedRoute, Router } from '@angular/router';
import { TransactionService } from '../../../transaction/transaction-monitor/transaction.service';
import { BanglaQrCustomerService } from '../bangla-qr-customer.service';

@Component({
    selector: 'app-bangla-qr-customer-transaction-details',
    templateUrl: './bangla-qr-customer-transaction-details.component.html',
    styleUrls: ['./bangla-qr-customer-transaction-details.component.scss'],
    standalone: false
})
export class BanglaQrCustomerTransactionDetailsComponent implements OnInit {
  transactionDetails: ITransaction | any;

  dropdownItems: any[] = [
    { value: 0, label: 'Transaction Initiated' },
    { value: 1, label: 'Transaction Successful' },
    { value: 2, label: 'Transaction Pending' },
    { value: 3, label: 'Transaction Failed' },
    { value: 4, label: 'Transaction Pending' },
  ];
  constructor(
    private activatedRoute: ActivatedRoute,
    private route: Router,
    private banglaQrCustomerService: BanglaQrCustomerService
  ) {}

  ngOnInit(): void {
    const id = this.activatedRoute?.snapshot?.params['id'];
    if (id) {
      this.getDetails(id);
    }
  }

  getDetails(id: string) {
    this.banglaQrCustomerService.getTransactionDetails(id).subscribe({
      next: (res: any) => {
        this.transactionDetails = res.data;
      },
      error: (err: any) => {},
    });
  }
  getTransactionStatusLabel(status: number): string {
    const item = this.dropdownItems.find((item) => item.value === status);
    return item ? item.label : 'Unknown Status';
  }
}
