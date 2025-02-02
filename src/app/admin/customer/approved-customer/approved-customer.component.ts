import { Component } from '@angular/core';
import { CUSTOMER_LIST_CONFIGS } from '../customer.model';

@Component({
  selector: 'app-approved-customer',
  template: '<app-customer-list-base [config]="config"></app-customer-list-base>',
})
export class ApprovedCustomerComponent {
  config = CUSTOMER_LIST_CONFIGS['approved'];   
}
