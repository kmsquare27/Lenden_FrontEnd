import { Component, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { TableLazyLoadEvent } from 'primeng/table';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { PgwMerchantFilter } from '../../merchant.model';
import { MerchantService } from '../../merchant.service';
import { PgwDetailsComponent } from '../pgw-details/pgw-details.component';

enum MerchantStatus {
  PENDING = 1,
  SUBMITTED = 2,
  SAND_BOX_APPROVED = 3,
  APPROVED = 4,
  REJECTED = 5,
}

@Component({
    selector: 'app-pgw-list',
    templateUrl: './pgw-list.component.html',
    styleUrls: ['./pgw-list.component.scss'],
    providers: [DialogService, DynamicDialogRef],
    standalone: false
})
export class PgwListComponent {
  @ViewChild('dataTable') dataTable: any;
  ref: DynamicDialogRef | undefined;
  queryModel: PgwMerchantFilter = new PgwMerchantFilter(0, 10);
  pgwMerchantList: any[] = [];
  totalSize: number = 0;
  private isResetting = false;
  constructor(
    public router: Router,
    private alertService: AlertService,
    private commonService: CommonService,
    private merchantService: MerchantService,
    public dialogService: DialogService,
    public ref2: DynamicDialogRef
  ) {}

  getPaymentGatewayList() {
    this.merchantService.getPaymentGatewayList(this.queryModel).subscribe({
      next: (res: any) => {
        if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.queryModel.pageNumber = res.body.data.currentPage;
          this.queryModel.pageSize = res.body.data.pageSize;
          this.totalSize = res.body.data.totalItems;
          this.pgwMerchantList = [...res.body.data.data];
        } else {
          this.alertService.showAlertMessage(
            res.body.responseCode,
            res.body.responseMessage
          );
        }
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }
  protected loadData(event: TableLazyLoadEvent) {
    if (this.isResetting) {
      return;
    }
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getPaymentGatewayList();
  }
  protected onFilter(op: OverlayPanel, event: Event) {
    if (this.queryModel.merchantWalletNo || this.queryModel.merchantCode) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      if (this.dataTable) {
        this.dataTable.first = 0;
      }
      this.getPaymentGatewayList();
    }
    op.hide();
  }
  protected onReset(op: OverlayPanel, event: Event) {
    this.isResetting = true;
    this.queryModel = new PgwMerchantFilter(0, 10);
    this.getPaymentGatewayList();
    if (this.dataTable) {
      this.dataTable.reset();
    }
    this.isResetting = false;
    op.hide();
  }

  show(merchant: any, header: string = 'Payment Website URL') {
    this.ref = this.dialogService.open(PgwDetailsComponent, {
      data: {
        merchant: merchant,
      },
      header: header,
      width: '60%',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
      maximizable: true,
    });
  }

  getStatusLabel(status: number): string {
    switch (status) {
      case MerchantStatus.PENDING:
        return 'PENDING';
      case MerchantStatus.SUBMITTED:
        return 'SUBMITTED';
      case MerchantStatus.SAND_BOX_APPROVED:
        return 'SANDBOX APPROVED';
      case MerchantStatus.APPROVED:
        return 'APPROVED';
      case MerchantStatus.REJECTED:
        return 'REJECTED';
      default:
        return 'UNKNOWN';
    }
  }
}
