import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { MERCHANT_LIST_CONFIGS } from '../merchant.model';
import { MerchantListBaseComponent } from '../shared/merchant-list-base/merchant-list-base.component';
import { MerchantListBaseService } from '../shared/merchant-list-base/merchant-list-base.service';

@Component({
  selector: 'app-pending-merchant',
  templateUrl: '../shared/merchant-list-base/merchant-list-base.component.html',
  styleUrls: ['../shared/merchant-list-base/merchant-list-base.component.scss'],
  standalone: false,
})
export class PendingMerchantComponent extends MerchantListBaseComponent {
  constructor(
    protected override merchantListBaseService: MerchantListBaseService,
    protected override alertService: AlertService,
    protected override commonService: CommonService,
    public override router: Router
  ) {
    super(merchantListBaseService, alertService, commonService, router);
    this.config = MERCHANT_LIST_CONFIGS['pending'];
  }
}
