import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IBanglaQrMerchantTransaction } from '../bangla-qr-merchant.model';
import { BanglaQrMerchantService } from '../bangla-qr-merchant.service';

@Component({
    selector: 'app-bangla-qr-merchant-transaction-details',
    templateUrl: './bangla-qr-merchant-transaction-details.component.html',
    styleUrls: ['./bangla-qr-merchant-transaction-details.component.scss'],
    standalone: false
})
export class BanglaQrMerchantTransactionDetailsComponent implements OnInit {
  transactionDetails: IBanglaQrMerchantTransaction | any;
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
    private banglaQrMerchantService: BanglaQrMerchantService
  ) {}

  ngOnInit(): void {
    const id = this.activatedRoute?.snapshot?.params['id'];
    if (id) {
      this.getDetails(id);
    }
  }

  getDetails(id: string) {
    this.banglaQrMerchantService.getTransactionDetails(id).subscribe({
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
