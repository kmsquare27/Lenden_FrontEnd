import { Component } from '@angular/core';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { catchError, forkJoin, of } from 'rxjs';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { MultiWalletService } from '../../multi-wallet.service';
import { MultiWalletChargeConfigFilter } from '../multi-wallet-charge-config.model';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';

@Component({
    selector: 'app-multi-wallet-charge-config-list',
    templateUrl: './multi-wallet-charge-config-list.component.html',
    styleUrls: ['./multi-wallet-charge-config-list.component.scss'],
    standalone: false
})
export class MultiWalletChargeConfigListComponent {
  featureList: string[] = [];
  multiWalletChargeConfigList: MultiWalletChargeConfigListComponent[] = [];
  queryModel: MultiWalletChargeConfigFilter = new MultiWalletChargeConfigFilter(
    0,
    10
  );
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  ascending = true;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  totalSize = 0;
  walletIdList: any;

  constructor(
    private multiWalletOperationService: MultiWalletService,
    private commonService: CommonService,
    private alertService: AlertService
  ) {}

  ngOnInit() {
    this.getDropDowns();
  }

  private getDropDowns() {
    forkJoin({
      walletInfoResponse: this.multiWalletOperationService
        .getWalletListInfo()
        .pipe(catchError((error) => of(error))),
      mappedFeatureConfigResponse: this.multiWalletOperationService
        .getMultiWalletMappedFeatureList()
        .pipe(catchError((error) => of(error))),
    }).subscribe((res: any) => {
      this.walletIdList = [...res.walletInfoResponse?.data];
      this.featureList = [...res.mappedFeatureConfigResponse?.data];
      this.getList();
    });
  }

  protected getList() {
    this.multiWalletOperationService
      .getMultiWalletChargeConfigList(this.queryModel)
      .subscribe({
        next: (res: any) => {
          this.multiWalletChargeConfigList = this.modifyListElem([
            ...res?.data?.data,
          ]);
          this.queryModel.pageSize = res?.data?.pageSize;
          this.totalSize = res?.data?.totalItems;
        },
        error: (err: any) => {
          this.alertService.showErrorMessage(err);
        },
      });
  }

  loadData(event: TableLazyLoadEvent) {
    if (this.multiWalletChargeConfigList.length > 0) {
      this.queryModel = {
        ...this.commonService.getPaginationQuery(event, this.queryModel),
      };
      this.getList();
    }
  }

  getWalletNameById(walletId: any) {
    const result = this.walletIdList.filter(
      (elem: any) => elem.key === walletId
    );
    return result.length > 0 ? result[0].value : null;
  }

  modifyListElem(obj: any) {
    return obj.map((elem: any) => {
      const newObj = elem;
      newObj.walletTitle = this.getWalletNameById(newObj.walletId);
      return newObj;
    });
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
      this.queryModel.featureCode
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
    this.queryModel = new MultiWalletChargeConfigFilter(0, 10);
    this.getList();
    op.hide();
  }
}
