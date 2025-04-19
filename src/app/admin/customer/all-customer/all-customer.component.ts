import { Component } from '@angular/core';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { CUSTOMER_LIST_CONFIGS, CustomerFilter } from '../customer.model';
import { CustomerListBaseComponent } from '../shared/customer-list-base/customer-list-base.component';
import { CustomerListBaseService } from '../shared/customer-list-base/customer-list-base.service';

@Component({
  selector: 'app-all-customer',
  templateUrl: '../shared/customer-list-base/customer-list-base.component.html',
  styleUrls: ['../shared/customer-list-base/customer-list-base.component.scss'],
})
export class AllCustomerComponent extends CustomerListBaseComponent {
  constructor(
    protected override customerListService: CustomerListBaseService,
    protected override alertService: AlertService,
    protected override commonService: CommonService
  ) {
    super(customerListService, alertService, commonService);
    this.config = CUSTOMER_LIST_CONFIGS['all'];
  }

  override getList() {
     if (this.queryModel.userIdentity === '') {
       this.queryModel.userIdentity = undefined;
     }

     if (this.selectedStatus) {
       this.queryModel.status = this.selectedStatus;
     }

     this.customerListService.getCustomerList(this.queryModel).subscribe({
       next: (res: any) => {
         if (res.responseCode === 'S100000') {
           this.customers = [...res.data.data];
           this.queryModel.pageNumber = res.data.currentPage;
           this.queryModel.pageSize = res.data.pageSize;
           this.totalSize = res.data.totalItems;
         } else {
           this.alertService.showErrorMessage('Failed to load customers');
         }
       },
       error: () => {
        this.alertService.showErrorMessage('Failed to load customers');
      },
    });
  }

  override onReset(op: any, event: Event) {
    event.preventDefault();
    this.selectedStatus = null;
    this.queryModel.userIdentity = null;
    this.queryModel = new CustomerFilter(0, 10);
    this.getList();
    op.hide();
  }
}
