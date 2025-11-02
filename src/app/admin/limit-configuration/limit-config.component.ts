import { Component, OnInit } from '@angular/core';
import { ConfirmationService, LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { limitFilter } from './limit-config.model';
import { LimitConfigService } from './limit-config.service';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { LimitConfigDetailsComponent } from './limit-config-details/limit-config-details.component';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';

@Component({
  selector: 'app-limit-config',
  templateUrl: './limit-config.component.html',
  styleUrls: ['./limit-config.component.scss'],
  providers: [ConfirmationService],
})
export class LimitConfigComponent implements OnInit {
  queryModel: limitFilter = new limitFilter(0, 10);
  totalSize: number = 0;
  limitList: any[] = [];
  isLoading: boolean = false;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  ref: DynamicDialogRef | undefined;

  constructor(
    private limitService: LimitConfigService,
    private commonService: CommonService,
    private alertService: AlertService,
    private dialogService: DialogService
  ) {}

  ngOnInit(): void {
    this.getLimitConfigurationList();
  }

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

  loadData(event: LazyLoadEvent) {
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
    if (this.hasActiveFilters) {
      this.queryModel = new limitFilter(0, 10);
      this.getLimitConfigurationList();
    }
    op.hide();
  }

  get hasActiveFilters(): boolean {
    return !!(
      this.queryModel.transactionTitle ||
      this.queryModel.transactionCategoryCode ||
      this.queryModel.transactionFeatureCode ||
      this.queryModel.transactionConfigCode
    );
  }

  getLimitDetails(id: string) {
    this.limitService.getLimintconfigDetails(id).subscribe({
      next: (res: any) => {
        if (res && res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.ref = this.dialogService.open(LimitConfigDetailsComponent, {
            header: 'Limit Configuration Details',
            width: '50%',
            contentStyle: { overflow: 'auto' },
            baseZIndex: 10000,
            maximizable: true,
            data: {
              limitDetails: res.data,
            },
          });
        } else {
          this.alertService.showErrorMessage(
            res.responseMessage || 'Failed to load limit configuration details'
          );
        }
      },
      error: (err: any) => {},
    });
  }

  openDetailsDialog(limit: any) {
    this.getLimitDetails(limit.transactionConfigCode);
  }

  ngOnDestroy() {
    if (this.ref) {
      this.ref.close();
    }
  }
}
