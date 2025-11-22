import { Component } from '@angular/core';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { CustomerPendingListService } from './customer-pending-list.service';
import { KycStatus } from '../../distributor/distributor.model';
import { TableLazyLoadEvent } from 'primeng/table';

@Component({
    selector: 'app-customer-pending-list',
    templateUrl: './customer-pending-list.component.html',
    styleUrls: ['./customer-pending-list.component.scss'],
    standalone: false
})
export class CustomerPendingListComponent {
  customerList: any[] = [];
  totalSize: number = 0;
  isApproved: boolean = true;
  remarks: string = '';
  queryModel = {
    pageNumber: 0,
    pageSize: 10,
    sortBy: 'id',
    sortOrder: 'desc',
  };
  displayDialog: boolean = false;
  selectedCustomer: any;
  kycStatus = KycStatus;
  selectedStatus: KycStatus = KycStatus.KYC_SUBMITTED;

  constructor(
    private customerPendingListService: CustomerPendingListService,
    private alertService: AlertService,
    protected commonService: CommonService
  ) {}

  ngOnInit(): void {
    this.selectedStatus = KycStatus.KYC_SUBMITTED;
    this.getList();
  }

  protected getList() {
    this.customerPendingListService
      .getCustomerPendingList({
        status: this.selectedStatus,
        query: this.queryModel,
      })
      .subscribe({
        next: (res) => {
          if (res.responseCode === 'S100000') {
            this.customerList = [...res.data.data];
            this.queryModel.pageSize = res.data.pageSize;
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

  updateCustomerStatus(customer: any) {
    this.selectedCustomer = customer;
    this.remarks = '';
    this.displayDialog = true;
  }

  onApprove() {
    this.customerPendingListService
      .updateCustomerStatus(this.selectedCustomer, this.remarks, true)
      .subscribe({
        next: (res) => {
          if (res.responseCode === 'S100000') {
            this.alertService.showSuccessMessage(
              'Customer approved successfully'
            );
            this.getList();
          } else {
            this.alertService.showErrorMessage('Failed to approve customer');
          }
        },
        error: (error) => {
          this.alertService.showErrorMessage('Failed to approve customer');
        },
        complete: () => {
          this.displayDialog = false;
        },
      });
  }

  onReject() {
    this.customerPendingListService
      .updateCustomerStatus(this.selectedCustomer, this.remarks, false)
      .subscribe({
        next: (res) => {
          if (res.responseCode === 'S100000') {
            this.alertService.showSuccessMessage(
              'Customer rejected successfully'
            );
            this.getList();
          } else {
            this.alertService.showErrorMessage('Failed to reject customer');
          }
        },
        error: (error) => {
          this.alertService.showErrorMessage('Failed to reject customer');
        },
        complete: () => {
          this.displayDialog = false;
        },
      });
  }
  onStatusChange(status: KycStatus) {
    this.selectedStatus = status;
    this.getList();
  }

  onFilter(op: any, event: any) {
    this.getList();
    op.hide();
  }

  onReset(op: any, event: any) {
    this.selectedStatus = KycStatus.KYC_SUBMITTED;
    this.getList();
    op.hide();
  }

  getHeaderTitle(): string {
    switch (this.selectedStatus) {
      case KycStatus.KYC_NOT_SUBMITTED:
        return 'All Customers - KYC Not Submitted';
      case KycStatus.KYC_SUBMITTED:
        return 'All Customers Pending KYC';
      case KycStatus.KYC_APPROVED:
        return 'All Customers - KYC Approved';
      case KycStatus.KYC_REJECTED:
        return 'All Customers - KYC Rejected';
      default:
        return 'All Customers';
    }
  }
  protected loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
      pageNumber: 0,
    };
    this.getList();
  }
}
