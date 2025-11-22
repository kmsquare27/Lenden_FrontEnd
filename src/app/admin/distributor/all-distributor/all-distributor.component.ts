import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { DISTRIBUTOR_LIST_CONFIGS, DistributorFilter } from '../distributor.model';
import { DistributorListBaseComponent } from '../shared/distributor-list-base/distributor-list-base.component';
import { DistributorListBaseService } from '../shared/distributor-list-base/distributor-list-base.service';

@Component({
  selector: 'app-all-distributor',
  templateUrl: '../shared/distributor-list-base/distributor-list-base.component.html',
  styleUrls: ['../shared/distributor-list-base/distributor-list-base.component.scss'],
  standalone: false,
})
export class AllDistributorComponent extends DistributorListBaseComponent {
  constructor(
    protected override distributorListService: DistributorListBaseService,
    protected override alertService: AlertService,
    protected override commonService: CommonService,
    public override router: Router
  ) {
    super(distributorListService, alertService, commonService, router);
    this.config = DISTRIBUTOR_LIST_CONFIGS['all'];
  }

  override getList() {
    // Clean up empty string values to prevent unnecessary API calls
    const cleanedQueryModel = this.cleanQueryModel();

    this.loading = true;
    const queryParams = {
      ...cleanedQueryModel,
      status: this.selectedStatus || undefined,
    };

    this.distributorListService.getDistributorList(queryParams).subscribe({
      next: (res: any) => {
        this.loading = false;
        if (res.responseCode === 'S100000') {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          // Transform data
          this.distributors = res.data.data.map((item: any, index: number) => ({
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
          err.error?.responseMessage || 'Failed to load distributors',
          err.error?.responseCode
        );
      },
    });
  }

  /**
   * Clean query model by removing empty strings and null values
   * This prevents unnecessary API calls with empty parameters
   */
  private cleanQueryModel(): DistributorFilter {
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
  override exportDistributorList() {
    if (this.isExporting) return;
    this.isExporting = true;
    const cleanedQueryModel = this.cleanQueryModel();
    const exportParams = {
      ...cleanedQueryModel,
      status: this.selectedStatus || undefined,
    };

    this.distributorListService.exportDistributorList(exportParams).subscribe({
      next: (res: any) => {
        this.downloadFile(res);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error?.responseMessage || 'Failed to export distributors',
          err.error?.responseCode
        );
      },
      complete: () => {
        this.isExporting = false;
      },
    });
  }
}
