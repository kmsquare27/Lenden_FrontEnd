import { Component } from '@angular/core';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { DSR_LIST_CONFIGS, DsrFilter } from '../dsr.model';
import { DsrListBaseComponent } from '../shared/dsr-list-base/dsr-list-base.component';
import { DsrListBaseService } from '../shared/dsr-list-base/dsr-list-base.service';

@Component({
  selector: 'app-all-dsr-list',
  templateUrl: '../shared/dsr-list-base/dsr-list-base.component.html',
  styleUrls: ['../shared/dsr-list-base/dsr-list-base.component.scss'],
})
export class AllDsrListComponent extends DsrListBaseComponent {
  constructor(
    protected override dsrListService: DsrListBaseService,
    protected override alertService: AlertService,
    protected override commonService: CommonService
  ) {
    super(dsrListService, alertService, commonService);
    this.config = DSR_LIST_CONFIGS['all'];
  }

  override getList() {
    if (this.queryModel.userIdentity === '') {
      this.queryModel.userIdentity = undefined;
    }

    if (this.selectedStatus) {
      this.queryModel.status = this.selectedStatus;
    }

    // Ensure page number is set properly
    if (this.dataTable && this.queryModel.pageNumber === 0) {
      this.dataTable.first = 0;
    }

    this.dsrListService.getDsrList(this.queryModel).subscribe({
      next: (res: any) => {
        if (res.responseCode === 'S100000') {
          this.dsrList = [...res.data.data];
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;

          // Force paginator to first page when filtering
          if (
            this.dataTable &&
            this.dataTable.first !== 0 &&
            this.queryModel.pageNumber === 0
          ) {
            setTimeout(() => {
              this.dataTable.first = 0;
            });
          }
        } else {
          this.alertService.showErrorMessage('Failed to load DSRs');
        }
      },
      error: () => {
        this.alertService.showErrorMessage('Failed to load DSRs');
      },
    });
  }

  // Override onReset to ensure it clears status and reloads all data
  override onReset(op: any, event: Event) {
    event.preventDefault();
    this.selectedStatus = null;
    this.queryModel = new DsrFilter(0, 10);

    // Important: Set first to 0 directly on the table before getting list
    if (this.dataTable) {
      this.dataTable.first = 0;
    }

    this.getList(); // Reload all data without filters
    op.hide();
  }

  // Override onFilter to ensure proper page reset
  override onFilter(op: any, event: Event) {
    event.preventDefault();

    if (this.selectedStatus || this.queryModel.userIdentity) {
      // Reset pagination explicitly
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;

      // Important: Set first to 0 directly on the table before getting list
      if (this.dataTable) {
        this.dataTable.first = 0;
      }

      this.getList();
      op.hide();
    }
  }
}
