import { Component } from '@angular/core';
import { MERCHANT_LIST_CONFIGS } from '../merchant.model';

@Component({
  selector: 'app-approved-merchant',
  template: '<app-merchant-list-base [config]="config"></app-merchant-list-base>',
})
export class ApprovedMerchantComponent {
  config = MERCHANT_LIST_CONFIGS['approved']; 
}

