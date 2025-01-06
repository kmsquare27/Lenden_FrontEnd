import { Component } from '@angular/core';
import { ConfirmationService } from 'primeng/api';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CustomerPendingListService } from './customer-pending-list.service';

@Component({
  selector: 'app-customer-pending-list',
  templateUrl: './customer-pending-list.component.html',
  styleUrls: ['./customer-pending-list.component.scss'],
})
export class CustomerPendingListComponent {
  customerList: any[] = [];
  totalSize: number = 0;
  queryModel: any = {
    pageSize: 10,
  };

  constructor(
    private customerPendingListService: CustomerPendingListService,
    private confirmationService: ConfirmationService,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    this.customerPendingListService.getCustomerList().subscribe({
      next: (res) => {
        if (res.responseCode === 'S100000') {
          this.customerList = res.data.data;
          this.totalSize = res.data.totalItems;
        } else {
          this.alertService.showErrorMessage('Failed to load customers');
        }
      },
      error: (error) => {
        this.alertService.showErrorMessage('Failed to load customers');
      },
    });
  }

  confirmApproval(customer: any) {
    this.confirmationService.confirm({
      message: 'Do you want to approve?',
      accept: () => {
        this.customerPendingListService
          .approveCustomer(customer.phoneNumber)
          .subscribe({
            next: (res) => {
              if (res.responseCode === 'S100000') {
                this.loadData();
                this.alertService.showSuccessMessage(
                  'Customer approved successfully'
                );
              } else {
                this.alertService.showErrorMessage(
                  'Failed to approve customer'
                );
              }
            },
            error: (error) => {
              this.alertService.showErrorMessage('Failed to approve customer');
            },
          });
      },
    });
  }
}
