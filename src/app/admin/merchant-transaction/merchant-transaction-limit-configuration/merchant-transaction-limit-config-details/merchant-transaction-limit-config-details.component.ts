import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MerchantTransactionLimitConfigModel } from '../merchant-transaction-limit-config.model';
import { MerchantTransactionLimitConfigService } from '../merchant-transaction-limit-config.service';

@Component({
    selector: 'app-limit-config-details',
    templateUrl: './merchant-transaction-limit-config-details.component.html',
    styleUrls: ['./merchant-transaction-limit-config-details.component.scss'],
    standalone: false
})
export class MerchantTransactionLimitConfigDetailsComponent implements OnInit{
  limitDetails : MerchantTransactionLimitConfigModel | null = null;
  constructor(private activatedRoute : ActivatedRoute, private route: Router, private limitConfigService: MerchantTransactionLimitConfigService) {}

  ngOnInit(): void {
    const id = this.activatedRoute?.snapshot?.params['id']
    if (id) {
      this.getMerchantTransactionLimitDetails(id);
    }
  }

  getMerchantTransactionLimitDetails(id:string) {
     this.limitConfigService.getLimintconfigDetails(id).subscribe({
      next: (res:any) => {
        this.limitDetails = res.data;
      },
      error: (err:any) => {

      }
     })
  }
}
