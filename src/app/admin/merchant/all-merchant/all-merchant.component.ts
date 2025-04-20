import { Component } from '@angular/core';
import { CommonService } from 'src/app/shared/services/common.service';
import { MerchantListBaseService } from '../shared/merchant-list-base/merchant-list-base.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { MERCHANT_LIST_CONFIGS, MerchantFilter } from '../merchant.model';
import { MerchantListBaseComponent } from '../shared/merchant-list-base/merchant-list-base.component';

@Component({
  selector: 'app-all-merchant',
  templateUrl: '../shared/merchant-list-base/merchant-list-base.component.html',
  styleUrls: ['../shared/merchant-list-base/merchant-list-base.component.scss']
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

   this.merchantListBaseService.getMerchantList(this.queryModel).subscribe({
     next: (res: any) => {
       if (res.responseCode === 'S100000') {
         this.merchants = [...res.data.data];
         this.queryModel.pageNumber = res.data.currentPage;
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
    event.preventDefault();
    this.selectedStatus = null;
    this.queryModel.userIdentity = null;
    this.queryModel = new MerchantFilter(0, 10);
    this.getList();
    op.hide();
  }
}
