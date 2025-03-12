import { Component } from '@angular/core';
import { CommonService } from 'src/app/shared/services/common.service';
import { PraListBaseService } from '../pra-list-base.service';
import { AlertService } from 'src/app/shared/services/alert.service';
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
    const query = {
      query: {
        ...this.queryModel,
        userIdentity: this.queryModel.userIdentity || undefined,
      },
      status: this.selectedStatus || undefined,
    };

    this.PRAListBaseService.getPRAList(query).subscribe({
      next: (res: any) => {
        if (res.responseCode === 'S100000') {
          this.PRAs = [...res.data.data];
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
        } else {
          this.alertService.showErrorMessage('Failed to load merchants');
        }
      },
      error: () => {
        this.alertService.showErrorMessage('Failed to load merchants');
      },
    });
  }

  override onReset(op: any, event: Event) {
    this.selectedStatus = null;
    this.queryModel.userIdentity = null;
    this.queryModel = new PRAFilter(0, 10);
    this.getList();
    op.toggle(event);
  }
}
