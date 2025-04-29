import { Component } from '@angular/core';
import { OverlayPanel } from 'primeng/overlaypanel';
import {
  MultiWalletFeatureConfigFilter,
  MultiWalletFeatureConfigList,
} from '../multi-wallet-feature-config.model';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { MultiWalletService } from '../../multi-wallet.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { LazyLoadEvent } from 'primeng/api';

@Component({
  selector: 'app-multi-wallet-feature-config-list',
  templateUrl: './multi-wallet-feature-config-list.component.html',
  styleUrls: ['./multi-wallet-feature-config-list.component.scss'],
})
export class MultiWalletFeatureConfigListComponent {
  multiWalletFeatureConfigList: MultiWalletFeatureConfigList[] = [];
  queryModel: MultiWalletFeatureConfigFilter =
    new MultiWalletFeatureConfigFilter(0, 10);
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  totalSize = 0;
  walletIdList: any;

  constructor(
    private multiWalletService: MultiWalletService,
    private commonService: CommonService
  ) {}

  ngOnInit() {
    this.getList();
  }

  protected getList() {
    this.multiWalletService
      .getMultiWalletFeatureConfigList(this.queryModel)
      .subscribe({
        next: (res: any) => {
          console.log("this is response",res);
          this.queryModel.pageNumber = res?.data?.currentPage;
          this.queryModel.pageSize = res?.data?.pageSize;
          this.totalSize = res?.data?.totalItems;
          this.multiWalletFeatureConfigList = [...res?.data?.data];
          console.log("store in multiwallet",this.multiWalletFeatureConfigList);
        },
        error: (err: any) => {
          console.log(err);
        },
      });
  }

  loadData(event: LazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getList();
  }

  onFilter(op: OverlayPanel, event: Event) {
    this.queryModel.fromDate = this.queryModel?.fromDate
      ? this.commonService
          .getUTCDate(this.queryModel.fromDate)
          .toISOString()
          .split('T')[0]
      : null;
    this.queryModel.toDate = this.queryModel?.toDate
      ? this.commonService
          .getUTCDate(this.queryModel.toDate)
          .toISOString()
          .split('T')[0]
      : null;

    if (
      this.queryModel.fromDate ||
      this.queryModel.toDate ||
      this.queryModel.featureName
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
    }
    op.hide();
  }

  onReset(op: OverlayPanel, event: Event) {
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
    this.queryModel = new MultiWalletFeatureConfigFilter(0, 10);
    this.getList();
    op.hide();
  }
}
