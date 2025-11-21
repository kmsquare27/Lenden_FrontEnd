import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { PraListBaseService } from '../pra-list-base.service';
import { PRA_LIST_CONFIGS, PRAFilter } from '../pra.model';
import { PraListBaseComponent } from '../shared/pra-list-base/pra-list-base.component';

@Component({
  selector: 'app-all-pra',
  templateUrl: '../shared/pra-list-base/pra-list-base.component.html',
  styleUrls: ['../shared/pra-list-base/pra-list-base.component.scss'],
  standalone: false,
})
export class AllPraComponent extends PraListBaseComponent {
  constructor(
    protected override PRAListBaseService: PraListBaseService,
    protected override alertService: AlertService,
    protected override commonService: CommonService,
    public override router: Router
  ) {
    super(PRAListBaseService, alertService, commonService, router);
    this.config = PRA_LIST_CONFIGS['all'];
  }

  override getList() {
    // Clean up empty string values to prevent unnecessary API calls
    const cleanedQueryModel = this.cleanQueryModel();

    this.loading = true;
    const queryParams = {
      ...cleanedQueryModel,
      status: this.selectedStatus || undefined,
    };

    this.PRAListBaseService.getPRAList(queryParams).subscribe({
      next: (res: any) => {
        this.loading = false;
        if (res.responseCode === 'S100000') {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          // Transform data
          this.PRAs = res.data.data.map((item: any, index: number) => ({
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
          err.error?.responseMessage || 'Failed to load PRA',
          err.error?.responseCode
        );
      },
    });
  }

  /**
   * Clean query model by removing empty strings and null values
   * This prevents unnecessary API calls with empty parameters
   */
  private cleanQueryModel(): PRAFilter {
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
  override exportPRAList() {
    if (this.isExporting) return;
    this.isExporting = true;
    const cleanedQueryModel = this.cleanQueryModel();
    const exportParams = {
      ...cleanedQueryModel,
      status: this.selectedStatus || undefined,
    };

    this.PRAListBaseService.exportPRAList(exportParams).subscribe({
      next: (res: any) => {
        this.downloadFile(res);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error?.responseMessage || 'Failed to export PRA',
          err.error?.responseCode
        );
      },
      complete: () => {
        this.isExporting = false;
      },
    });
  }
}
