import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { CUSTOMER_LIST_CONFIGS, CustomerFilter } from '../customer.model';
import { CustomerListBaseComponent } from '../shared/customer-list-base/customer-list-base.component';
import { CustomerListBaseService } from '../shared/customer-list-base/customer-list-base.service';

@Component({
  selector: 'app-all-customer',
  templateUrl: '../shared/customer-list-base/customer-list-base.component.html',
  styleUrls: ['../shared/customer-list-base/customer-list-base.component.scss'],
  standalone: false,
})
export class AllCustomerComponent extends CustomerListBaseComponent {
  constructor(
    protected override customerListService: CustomerListBaseService,
    protected override alertService: AlertService,
    protected override commonService: CommonService,
    public override router: Router
  ) {
    super(customerListService, alertService, commonService, router);
    this.config = CUSTOMER_LIST_CONFIGS['all'];
  }

  override getList() {
    // Clean up empty string values to prevent unnecessary API calls
    const cleanedQueryModel = this.cleanQueryModel();

    this.loading = true;
    const queryParams = {
      ...cleanedQueryModel,
      status: this.selectedStatus || undefined,
    };

    this.customerListService.getCustomerList(queryParams).subscribe({
      next: (res: any) => {
        this.loading = false;
        if (res.responseCode === 'S100000') {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          // Transform data
          this.customers = res.data.data.map((item: any, index: number) => ({
            ...item,
            rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
          }));
        } else {
          this.alertService.showAlertMessage(res.responseCode, res.responseMessage);
        }
      },
      error: (err: any) => {
        this.loading = false;
        this.alertService.showCommonAlertMessage(
          err.error?.responseMessage || 'Failed to load customers',
          err.error?.responseCode
        );
      },
    });
  }

  /**
   * Clean query model by removing empty strings and null values
   * This prevents unnecessary API calls with empty parameters
   */
  private cleanQueryModel(): CustomerFilter {
    const cleaned = { ...this.queryModel };

    // Clean string fields - convert empty strings to undefined
    if (cleaned.userIdentity === '' || cleaned.userIdentity === null) {
      cleaned.userIdentity = undefined;
    }

    if (cleaned.nid === '' || cleaned.nid === null) {
      cleaned.nid = undefined;
    }

    // Clean date fields - ensure they're properly formatted or undefined
    if (!cleaned.dob) {
      cleaned.dob = undefined;
    }

    if (!cleaned.fromDate) {
      cleaned.fromDate = undefined;
    }

    if (!cleaned.toDate) {
      cleaned.toDate = undefined;
    }

    return cleaned;
  }

  /**
   * Override export to use cleaned query model
   */
  override exportCustomerList() {
    if (this.isExporting) return;
    this.isExporting = true;
    const cleanedQueryModel = this.cleanQueryModel();
    const exportParams = {
      ...cleanedQueryModel,
      status: this.selectedStatus || undefined,
    };

    this.customerListService.exportCustomerList(exportParams).subscribe({
      next: (res: any) => {
        this.downloadFile(res);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error?.responseMessage || 'Failed to export customers',
          err.error?.responseCode
        );
      },
      complete: () => {
        this.isExporting = false;
      },
    });
  }
}
