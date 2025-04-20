import { Component } from '@angular/core';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { PraListBaseService } from '../pra-list-base.service';
import { PRA_LIST_CONFIGS, PRAFilter } from '../pra.model';
import { PraListBaseComponent } from '../shared/pra-list-base/pra-list-base.component';

@Component({
  selector: 'app-all-pra',
  templateUrl: '../shared/pra-list-base/pra-list-base.component.html',
  styleUrls: ['../shared/pra-list-base/pra-list-base.component.scss'],
})
export class AllPraComponent extends PraListBaseComponent {
  constructor(
    protected override PRAListBaseService: PraListBaseService,
    protected override alertService: AlertService,
    protected override commonService: CommonService
  ) {
    super(PRAListBaseService, alertService, commonService);
    this.config = PRA_LIST_CONFIGS['all'];
  }

  override getList() {
    if (this.queryModel.userIdentity === '') {
      this.queryModel.userIdentity = undefined;
    }

    if (this.selectedStatus) {
      this.queryModel.status = this.selectedStatus;
    }

    this.PRAListBaseService.getPRAList(this.queryModel).subscribe({
      next: (res: any) => {
        if (res.responseCode === 'S100000') {
          this.PRAs = [...res.data.data];
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
        } else {
          this.alertService.showErrorMessage('Failed to load PRA');
        }
      },
      error: () => {
        this.alertService.showErrorMessage('Failed to load PRA');
      },
    });
  }

  override onReset(op: any, event: Event) {
    event.preventDefault();
    this.selectedStatus = null;
    this.queryModel.userIdentity = null;
    this.queryModel = new PRAFilter(0, 10);
    this.getList();
    op.hide();
  }
}
