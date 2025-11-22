import { Component, OnInit } from '@angular/core';
import {
  CardChargeFeeHistoryFilter,
  ICardChargeFeeHistory,
} from '../debit-card-operations-card-charge-fee-history.model';
import { DebitCardOpeartionsService } from '../../debit-card-opeartions.service';
import { CommonService } from 'src/app/shared/services/common.service';
import saveAs from 'file-saver';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';

@Component({
    selector: 'app-debit-card-operations-card-charge-history-list',
    templateUrl: './debit-card-operations-card-charge-history-list.component.html',
    styleUrls: ['./debit-card-operations-card-charge-history-list.component.css'],
    standalone: false
})
export class DebitCardOperationsCardChargeHistoryListComponent
  implements OnInit
{
  cardChargeHistoryList: ICardChargeFeeHistory[] = [];
  cardNetworkList: string[] = [];
  cardTypeList: string[] = [];
  queryModel: CardChargeFeeHistoryFilter = new CardChargeFeeHistoryFilter(
    0,
    10
  );
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  totalSize: any;
  isExportButtonEnable: any = true;

  constructor(
    private debitCardOperationService: DebitCardOpeartionsService,
    private commonService: CommonService
  ) {}
  ngOnInit() {}

  protected getCardChargeFeeHistoryList() {
    this.debitCardOperationService
      .getCardChargeFeeHistoryList(this.queryModel)
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.cardChargeHistoryList = [...res?.data?.data];
        },
        error: (err: any) => {
          console.log(err);
        },
      });
  }

  loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getCardChargeFeeHistoryList();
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
      this.queryModel.toDate
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getCardChargeFeeHistoryList();
      this.isExportButtonEnable = false;
    }
    op.hide();
  }

  onReset(op: OverlayPanel, event: Event) {
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
    this.queryModel = new CardChargeFeeHistoryFilter(0, 10);
    this.getCardChargeFeeHistoryList();
    this.isExportButtonEnable = true;
    op.hide();
  }

  onExport() {
    const model = this.queryModel;
    model.pageNumber = 0;
    model.pageSize = -1;
    this.debitCardOperationService.exportCardChargeHistory(model).subscribe({
      next: (res: any) => {
        console.log(res);
        this.downloadFile(res);
        this.queryModel.pageSize = 10;
      },
      error: (err: any) => {
        console.log(err);
      },
    });
  }

  downloadFile(res: any) {
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], 'Card Charge History Report' + '.xlsx', {
      type: 'application/vnd.ms.excel',
    });
    saveAs(file);
  }
}
