import { Component, OnInit } from '@angular/core';
import { ConfirmationService,  } from 'primeng/api'; import { TableLazyLoadEvent } from 'primeng/table';
import { OverlayPanel } from 'primeng/overlaypanel';
import { QueryModel } from 'src/app/shared/common/query.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { limitFilter } from './merchant-transaction-limit-config.model';
import { MerchantTransactionLimitConfigService } from './merchant-transaction-limit-config.service';

@Component({
    selector: 'app-limit-config',
    templateUrl: './merchant-transaction-limit-config.component.html',
    styleUrls: ['./merchant-transaction-limit-config.component.scss'],
    providers: [ConfirmationService],
    standalone: false
})
export class MerchantTransactionLimitConfigComponent implements OnInit {
  queryModel: limitFilter = new limitFilter(0, 10);
  totalSize: number = 0;
  limitList: any[] = [];
  isLoading: boolean = false;

  constructor(
    private limitService: MerchantTransactionLimitConfigService,
    private commonService: CommonService,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {}

  getMerchantTransactionLimitConfigurationList() {
    this.limitService
      .getMerchantTransactionLimitList(this.queryModel)
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.limitList = [...res.data.data];
        },
        error: (err: any) => {
          this.alertService.showErrorMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
  }

  loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getMerchantTransactionLimitConfigurationList();
  }

  onFilter(op: OverlayPanel, event: any) {
    if (
      this.queryModel.transactionTitle ||
      this.queryModel.transactionCategoryCode ||
      this.queryModel.transactionFeatureCode ||
      this.queryModel.transactionConfigCode ||
      this.queryModel.groupCode
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getMerchantTransactionLimitConfigurationList();
    }
    op.toggle(event);
  }

  onReset(op: OverlayPanel, event: any) {
    op.toggle(event);
    this.queryModel = new limitFilter(0, 10);
    this.getMerchantTransactionLimitConfigurationList();
  }
}
