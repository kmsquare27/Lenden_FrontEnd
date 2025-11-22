import { Component } from '@angular/core';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import {
  MultiWalletFeatureConfigFilter,
  IMappedResponseList,
} from '../multi-wallet-wallets.model';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { MultiWalletService } from '../../multi-wallet.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { UserType } from 'src/app/shared/common/common.constant';
import { SelectItem } from 'primeng/api';
import { AlertService } from 'src/app/shared/services/alert.service';

@Component({
    selector: 'app-multi-wallet-wallets-list',
    templateUrl: './multi-wallet-wallets-list.component.html',
    styleUrls: ['./multi-wallet-wallets-list.component.scss'],
    standalone: false
})
export class MultiWalletWalletsListComponent {
  multiWalletList: IMappedResponseList[] = [];
  queryModel: MultiWalletFeatureConfigFilter =
    new MultiWalletFeatureConfigFilter(1, 10);
  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  totalSize = 0;
  walletIdList: any;

  userTypeOptions: SelectItem[] = [
    { label: 'Customer', value: UserType.CUSTOMER },
    { label: 'Merchant', value: UserType.MERCHANT },
    { label: 'Agent', value: UserType.AGENT },
    { label: 'Distributor', value: UserType.DISTRIBUTOR },
    { label: 'DSR', value: UserType.DSR },
    { label: 'Retail Merchant', value: UserType.RETAIL_MERCHANT },
  ];
  statusOptions: SelectItem[] = [
    { label: 'All', value: 'all' },
    { label: 'Active', value: 'active' },
    { label: 'Inactive', value: 'inactive' },
  ];

  constructor(
    private multiWalletService: MultiWalletService,
    private commonService: CommonService,
    private alertService: AlertService
  ) {}

  ngOnInit() {
    this.queryModel.status = 'all';
    this.getList();
  }

  protected getList() {
    this.multiWalletService.getWalletListInfo(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res?.data?.currentPage;
        this.queryModel.pageSize = res?.data?.pageSize;
        this.totalSize = res?.data?.totalItems;
        this.multiWalletList = [...res?.data];
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getList();
  }

  onFilter(op: OverlayPanel, event: Event) {
    if (
      this.queryModel.walletName ||
      this.queryModel.userType ||
      this.queryModel.status
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
    }
    op.hide();
  }

  onReset(op: OverlayPanel, event: Event) {
    this.queryModel = new MultiWalletFeatureConfigFilter(0, 10);
    this.queryModel.status = 'all';
    this.getList();
    op.hide();
  }
}
