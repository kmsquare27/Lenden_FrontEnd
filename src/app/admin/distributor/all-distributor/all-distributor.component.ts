import { Component } from '@angular/core';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { DISTRIBUTOR_LIST_CONFIGS, DistributorFilter } from '../distributor.model';
import { DistributorListBaseService } from '../shared/distributor-list-base/distributor-list-base.service';
import { DistributorListBaseComponent } from '../shared/distributor-list-base/distributor-list-base.component';
@Component({
  selector: 'app-all-distributor',
  templateUrl: '../shared/distributor-list-base/distributor-list-base.component.html',
  styleUrls: ['../shared/distributor-list-base/distributor-list-base.component.scss'],
})
export class AllDistributorComponent extends DistributorListBaseComponent {
  constructor(
    protected override distributorListService: DistributorListBaseService,
    protected override alertService: AlertService,
    protected override commonService: CommonService
  ) {
    super(distributorListService, alertService, commonService);
    this.config = DISTRIBUTOR_LIST_CONFIGS['all'];
  }

  override getList() {
    if (this.queryModel.userIdentity === '') {
      this.queryModel.userIdentity = undefined;
    }

    if (this.selectedStatus) {
      this.queryModel.status = this.selectedStatus;
    }

    this.distributorListService.getDistributorList(this.queryModel).subscribe({
      next: (res: any) => {
        if (res.responseCode === 'S100000') {
          this.distributors = [...res.data.data];
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
        } else {
          this.alertService.showErrorMessage('Failed to load distributors');
        }
      },
      error: () => {
        this.alertService.showErrorMessage('Failed to load distributors');
      },
    });
  }
  override onReset(op: any, event: Event) {
    event.preventDefault();
    this.selectedStatus = null;
    this.queryModel.userIdentity = null;
    this.queryModel = new DistributorFilter(0, 10);
    this.getList();
    op.hide();
  }
}
