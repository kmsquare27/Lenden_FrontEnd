import { Component } from '@angular/core';
import { IMerchantTransaction } from '../merchant-transaction-monitor.model';
import { ActivatedRoute, Router } from '@angular/router';
import { MerchantTransactionMonitorService } from '../merchant-transaction-monitor.service';

@Component({
    selector: 'app-merchant-transaction-monitor-details',
    templateUrl: './merchant-transaction-monitor-details.component.html',
    styleUrls: ['./merchant-transaction-monitor-details.component.scss'],
    standalone: false
})
export class MerchantTransactionMonitorDetailsComponent {
  transactionDetails: IMerchantTransaction | any;
  constructor(
    private activatedRoute: ActivatedRoute,
    private route: Router,
    private merchantTransactionMonitorService: MerchantTransactionMonitorService
  ) {}

  ngOnInit(): void {
    const id = this.activatedRoute?.snapshot?.params['id'];
    if (id) {
      this.getDetails(id);
    }
  }

  getDetails(id: string) {
    this.merchantTransactionMonitorService.getTransactionDetails(id).subscribe({
      next: (res: any) => {
        this.transactionDetails = res.data;
      },
      error: (err: any) => {},
    });
  }
}
