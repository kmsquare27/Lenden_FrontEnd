import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { MERCHANT_LIST_CONFIGS, MerchantFilter } from '../merchant.model';
import { MerchantListBaseComponent } from '../shared/merchant-list-base/merchant-list-base.component';
import { MerchantListBaseService } from '../shared/merchant-list-base/merchant-list-base.service';

@Component({
  selector: 'app-all-merchant',
  templateUrl: '../shared/merchant-list-base/merchant-list-base.component.html',
  styleUrls: ['../shared/merchant-list-base/merchant-list-base.component.scss'],
  standalone: false,
})
export class AllMerchantComponent extends MerchantListBaseComponent {
  constructor(
    protected override merchantListBaseService: MerchantListBaseService,
    protected override alertService: AlertService,
    protected override commonService: CommonService,
    public override router: Router
  ) {
    super(merchantListBaseService, alertService, commonService, router);
    this.config = MERCHANT_LIST_CONFIGS['all'];
  }

  override getList() {
    // Clean up empty string values to prevent unnecessary API calls
    const cleanedQueryModel = this.cleanQueryModel();

    this.loading = true;
    const queryParams = {
      ...cleanedQueryModel,
      status: this.selectedStatus || undefined,
    };

    this.merchantListBaseService.getMerchantList(queryParams).subscribe({
      next: (res: any) => {
        this.loading = false;
        if (res.responseCode === 'S100000') {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          // Transform data
          this.merchants = res.data.data.map((item: any, index: number) => ({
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
          err.error?.responseMessage || 'Failed to load merchants',
          err.error?.responseCode
        );
      },
    });
  }

  /**
   * Clean query model by removing empty strings and null values
   * This prevents unnecessary API calls with empty parameters
   */
  private cleanQueryModel(): MerchantFilter {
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
  override exportMerchantList() {
    if (this.isExporting) return;
    this.isExporting = true;
    const cleanedQueryModel = this.cleanQueryModel();
    const exportParams = {
      ...cleanedQueryModel,
      status: this.selectedStatus || undefined,
    };

    this.merchantListBaseService.exportMerchantList(exportParams).subscribe({
      next: (res: any) => {
        this.downloadFile(res);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error?.responseMessage || 'Failed to export merchants',
          err.error?.responseCode
        );
      },
      complete: () => {
        this.isExporting = false;
      },
    });
  }
}
