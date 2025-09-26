import { Component } from '@angular/core';
import { CUSTOMER_LIST_CONFIGS } from '../customer.model';

@Component({
    selector: 'app-pending-customer',
    template: '<app-customer-list-base [config]="config"></app-customer-list-base>',
    standalone: false
})
export class PendingCustomerComponent {
  config = CUSTOMER_LIST_CONFIGS['pending'];
}
