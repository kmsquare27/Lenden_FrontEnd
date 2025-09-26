import { Component } from '@angular/core';
import { MERCHANT_LIST_CONFIGS } from '../merchant.model';

@Component({
    selector: 'app-pending-merchant',
    template: '<app-merchant-list-base [config]="config"></app-merchant-list-base>',
    standalone: false
})
export class PendingMerchantComponent {
  config = MERCHANT_LIST_CONFIGS['pending'];
}
