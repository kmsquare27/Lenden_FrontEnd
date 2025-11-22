import { Component } from '@angular/core';
import saveAs from 'file-saver';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import {
  formatNumberWithFourDecimals,
  TRANSACTION_STATUS,
} from 'src/app/shared/common/common.constant';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import {
  MerchantTransactionFilter,
  IMerchantTransaction,
} from '../../merchant-transaction/merchant-transaction-monitor/merchant-transaction-monitor.model';
import { MerchantTransactionMonitorService } from '../../merchant-transaction/merchant-transaction-monitor/merchant-transaction-monitor.service';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';

@Component({
    selector: 'app-merchant-settlement',
    templateUrl: './merchant-settlement.component.html',
    styleUrls: ['./merchant-settlement.component.scss'],
    standalone: false
})
export class MerchantSettlementComponent {
  queryModel: MerchantTransactionFilter = new MerchantTransactionFilter(0, 10);
  totalSize: number = 0;
  transactionList: IMerchantTransaction[] = [];
  maxDate: any = new Date();
  minDate: any = new Date();
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  constructor(
    private merchantTransactionMonitorService: MerchantTransactionMonitorService,
    private commonService: CommonService,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.queryModel.transactionCategoryName = 'Payment';
  }

  setMinMaxDate() {
    // this.maxDate = new Date(this.queryModel.toDate);
    // this.minDate = new Date(this.queryModel.fromDate);
  }

  dropdownItems: any[] = [...TRANSACTION_STATUS];

  getTransactionHistory() {
    this.merchantTransactionMonitorService
      .getTransactionList(this.queryModel)
      .subscribe({
        next: (res: any) => {
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.queryModel.pageNumber = res.data.currentPage;
            this.queryModel.pageSize = res.data.pageSize;
            this.totalSize = res.data.totalItems;
            this.transactionList = [...res.data.data];
          } else {
            this.alertService.showAlertMessage(
              res.responseCode,
              res.responseMessage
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

  loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getTransactionHistory();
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
      this.queryModel.userIdentity ||
      this.queryModel.fromDate ||
      this.queryModel.toDate ||
      this.queryModel.transactionCategoryCode ||
      this.queryModel.transactionCategoryName ||
      this.queryModel.senderAccountName ||
      this.queryModel.receiverAccountName ||
      this.queryModel.transactionRefNo ||
      this.queryModel.transactionStatus
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getTransactionHistory();
      op.toggle(event);
    }
  }

  onReset(op: OverlayPanel, event: Event) {
    this.queryModel = new MerchantTransactionFilter(0, 10);
    this.getTransactionHistory();
    op.toggle(event);
  }

  onExport() {
    this.queryModel.pageNumber = 0;
    this.queryModel.pageSize = -1;
    this.queryModel.transactionCategoryName = 'Payment';

    this.merchantTransactionMonitorService
      .exportTransactionHistory(this.queryModel)
      .subscribe({
        next: (res: any) => {
          this.downloadFile(res);
        },
        error: (err: any) => {
          this.alertService.showErrorMessage(err);
        },
      });
  }

  downloadFile(res: any) {
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], 'Merchant Settlement Report' + '.xlsx', {
      type: 'application/vnd.ms.excel',
    });
    saveAs(file);
  }
}
