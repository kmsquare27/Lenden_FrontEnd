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
    const query = {
      query: {
        ...this.queryModel,
        userIdentity: this.queryModel.userIdentity || undefined,
      },
      status: this.selectedStatus || undefined,
    };

    this.dsrListService.getDsrList(query).subscribe({
      next: (res: any) => {
        if (res.responseCode === 'S100000') {
          this.dsrList = [...res.data.data];
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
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
    this.selectedStatus = null;
    this.queryModel.userIdentity = null;
    this.queryModel = new DsrFilter(0, 10);
    this.getList(); // Reload all data without filters
    op.toggle(event);
  }
}
