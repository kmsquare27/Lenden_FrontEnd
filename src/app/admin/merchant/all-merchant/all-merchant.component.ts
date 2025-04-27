import { Component } from '@angular/core';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { MERCHANT_LIST_CONFIGS, MerchantFilter } from '../merchant.model';
import { MerchantListBaseComponent } from '../shared/merchant-list-base/merchant-list-base.component';
import { MerchantListBaseService } from '../shared/merchant-list-base/merchant-list-base.service';

@Component({
  selector: 'app-all-merchant',
  templateUrl: '../shared/merchant-list-base/merchant-list-base.component.html',
  styleUrls: ['../shared/merchant-list-base/merchant-list-base.component.scss'],
})
export class AllMerchantComponent extends MerchantListBaseComponent {
  constructor(
    protected override merchantListBaseService: MerchantListBaseService,
    protected override alertService: AlertService,
    protected override commonService: CommonService
  ) {
    super(merchantListBaseService, alertService, commonService);
    this.config = MERCHANT_LIST_CONFIGS['all'];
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

    this.merchantListBaseService.getMerchantList(this.queryModel).subscribe({
      next: (res: any) => {
        if (res.responseCode === 'S100000') {
          this.merchants = [...res.data.data];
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
          this.alertService.showErrorMessage('Failed to load merchants');
        }
      },
      error: () => {
        this.alertService.showErrorMessage('Failed to load merchants');
      },
    });
  }

  override onReset(op: any, event: Event) {
    event.preventDefault();
    this.selectedStatus = null;
    this.queryModel = new MerchantFilter(0, 10);

    // Important: Set first to 0 directly on the table before getting list
    if (this.dataTable) {
      this.dataTable.first = 0;
    }

    this.getList(); // Reload all data without filters
    op.hide();
  }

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
