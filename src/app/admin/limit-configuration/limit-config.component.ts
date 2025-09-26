import { Component, OnInit } from '@angular/core';
import { ConfirmationService,  } from 'primeng/api'; import { TableLazyLoadEvent } from 'primeng/table';
import { OverlayPanel } from 'primeng/overlaypanel';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { limitFilter } from './limit-config.model';
import { LimitConfigService } from './limit-config.service';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';

@Component({
    selector: 'app-limit-config',
    templateUrl: './limit-config.component.html',
    styleUrls: ['./limit-config.component.scss'],
    providers: [ConfirmationService],
    standalone: false
})
export class LimitConfigComponent implements OnInit {
  queryModel: limitFilter = new limitFilter(0, 10);
  totalSize: number = 0;
  limitList: any[] = [];
  isLoading: boolean = false;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  constructor(
    private limitService: LimitConfigService,
    private commonService: CommonService,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {}

  getLimitConfigurationList() {
    this.limitService.getLimitList(this.queryModel).subscribe({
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
    this.getLimitConfigurationList();
  }

  onFilter(op: OverlayPanel, event: any) {
    if (
      this.queryModel.transactionTitle ||
      this.queryModel.transactionCategoryCode ||
      this.queryModel.transactionFeatureCode ||
      this.queryModel.transactionConfigCode
      // ||
      // this.queryModel.groupCode
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getLimitConfigurationList();
    }
    op.hide();
  }

  onReset(op: OverlayPanel, event: any) {
    this.queryModel = new limitFilter(0, 10);
    this.getLimitConfigurationList();
    op.hide();
  }
}
