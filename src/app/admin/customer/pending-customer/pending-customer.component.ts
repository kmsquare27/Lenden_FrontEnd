import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { CUSTOMER_LIST_CONFIGS } from '../customer.model';
import { CustomerListBaseComponent } from '../shared/customer-list-base/customer-list-base.component';
import { CustomerListBaseService } from '../shared/customer-list-base/customer-list-base.service';

@Component({
  selector: 'app-pending-customer',
  templateUrl: '../shared/customer-list-base/customer-list-base.component.html',
  styleUrls: ['../shared/customer-list-base/customer-list-base.component.scss'],
  standalone: false,
})
export class PendingCustomerComponent extends CustomerListBaseComponent {
  constructor(
    protected override customerListService: CustomerListBaseService,
    protected override alertService: AlertService,
    protected override commonService: CommonService,
    public override router: Router
  ) {
    super(customerListService, alertService, commonService, router);
    this.config = CUSTOMER_LIST_CONFIGS['pending'];
  }
}
