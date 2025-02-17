import { Component, Input, OnInit } from '@angular/core';
import { LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import {
  CustomerFilter,
  CustomerListConfig,
  KycStatus,
} from '../../customer.model';
import { CustomerListBaseService } from './customer-list-base.service';

@Component({
  selector: 'app-customer-list-base',
  templateUrl: './customer-list-base.component.html',
  styleUrls: ['./customer-list-base.component.scss'],
})
export class CustomerListBaseComponent implements OnInit {
  @Input() config!: CustomerListConfig;

  customers: any[] = [];
  totalSize: number = 0;
  remarks: string = '';
  queryModel: CustomerFilter = new CustomerFilter(0, 10);
  displayDialog: boolean = false;
  selectedCustomer: any;
  kycStatus = KycStatus;
  selectedStatus: KycStatus | null = null;

  constructor(
    protected customerListService: CustomerListBaseService,
    protected alertService: AlertService,
    protected commonService: CommonService
  ) {}

  ngOnInit(): void {
    if (!this.config.showStatusFilter && this.config.defaultStatus) {
      this.selectedStatus = this.config.defaultStatus;
      this.getList();
    } else if (this.config.showStatusFilter) {
      this.getList();
    }
  }

  protected getList() {
    const query: any = {
      query: {
        ...this.queryModel,
      },
    };

    if (this.selectedStatus) {
      query.status = this.selectedStatus;
    }

    this.customerListService.getCustomerList(query).subscribe({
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

  updateCustomerStatus(customer: any) {
    this.selectedCustomer = customer;
    this.remarks = '';
    this.displayDialog = true;
  }

  onApprove() {
    this.customerListService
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
        error: () => {
          this.alertService.showErrorMessage('Failed to approve customer');
        },
        complete: () => {
          this.displayDialog = false;
        },
      });
  }

  onReject() {
    this.customerListService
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
        error: () => {
          this.alertService.showErrorMessage('Failed to reject customer');
        },
        complete: () => {
          this.displayDialog = false;
        },
      });
  }

  onFilter(op: OverlayPanel, event: Event) {
    this.getList();
    op.toggle(event);
  }

  onReset(op: OverlayPanel, event: Event) {
    if (this.config.showStatusFilter) {
      this.selectedStatus = null;
      this.queryModel = new CustomerFilter(0, 10);
      this.getList();
    } else {
      this.queryModel = new CustomerFilter(0, 10);
      this.getList();
    }
    op.toggle(event);
  }

  protected loadData(event: LazyLoadEvent) {
    if (this.customers.length > 0) {
      this.queryModel = {
        ...this.commonService.getPaginationQuery(event, this.queryModel),
      };
      this.getList();
    }
  }
}
