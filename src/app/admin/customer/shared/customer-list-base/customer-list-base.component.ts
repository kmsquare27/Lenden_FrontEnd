import { Component, Input, OnInit, ViewChild } from '@angular/core';
import * as saveAs from 'file-saver';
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
  @ViewChild('dataTable') dataTable: any;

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
    if (this.selectedStatus) {
      this.queryModel.status = this.selectedStatus;
    }
    this.customerListService.getCustomerList(this.queryModel).subscribe({
      next: (res: any) => {
        if (res.responseCode === 'S100000') {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.customers = [...res.data.data];
        } else {
          this.alertService.showErrorMessage('Failed to load customers');
        }
      },
      error: (err: any) => {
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
    event.preventDefault();
    this.getList();
    if (this.dataTable) {
      this.dataTable.reset();
    }
    op.hide();
  }

  onReset(op: OverlayPanel, event: Event) {
    event.preventDefault();
    this.queryModel = new CustomerFilter(0, 10);
    this.getList();
    if (this.dataTable) {
      this.dataTable.reset();
    }
    op.hide();
  }

  protected loadData(event: LazyLoadEvent) {
    if (this.customers.length > 0) {
      this.queryModel = {
        ...this.commonService.getPaginationQuery(event, this.queryModel),
      };
      this.getList();
    }
  }

  exportCustomerList() {
    if (this.selectedStatus) {
      this.customerListService
        .exportCustomerList({ status: this.selectedStatus })
        .subscribe({
          next: (res: any) => {
          if (res.body.responseCode !== 'S100000') {
              this.alertService.showCommonAlertMessage(
                res.body.responseMessage,
                res.body.responseCode
              );
              return;
            }
            this.downloadFile(res);
          },
          error: (err: any) => {
            console.log(err);
            this.alertService.showCommonAlertMessage(
              err.error.responseMessage,
              err.error.responseCode
            );
          },
        });
    } else {
      this.customerListService.exportCustomerList({}).subscribe({
        next: (res: any) => {
          if (res.body.responseCode !== 'S100000') {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            return;
          }
          this.downloadFile(res);
        },
        error: (err: any) => {
          console.log(err);
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
    }
  }

  downloadFile(res: any) {
    const fileName = `${
      this.selectedStatus ? this.selectedStatus : this.config.title
    } List ${new Date().toISOString().split('T')[0]}`;
    const blob = new Blob([res], { type: 'application/xlsx' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/xlsx',
    });
    saveAs(file);
  }
}
