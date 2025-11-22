import { Component, OnInit } from '@angular/core';
import {
  IRequestHistory,
  RequestHistoryFilter,
} from '../debit-card-operations-request-history.model';
import { DebitCardOpeartionsService } from '../../debit-card-opeartions.service';
import { CommonService } from 'src/app/shared/services/common.service';
import saveAs from 'file-saver';
import { catchError, forkJoin, of } from 'rxjs';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';

@Component({
    selector: 'app-debit-card-operations-request-history-list',
    templateUrl: './debit-card-operations-request-history-list.component.html',
    styleUrls: ['./debit-card-operations-request-history-list.component.css'],
    standalone: false
})
export class DebitCardOperationsRequestHistoryListComponent implements OnInit {
  requestHistoryList: IRequestHistory[] = [];
  requestedHistoryActions: string[] = [];
  cardNetworkList: string[] = [];
  cardTypeList: string[] = [];
  queryModel: RequestHistoryFilter = new RequestHistoryFilter(0, 10);
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  totalSize: any;
  isExportButtonEnable: any = true;
  walletTypeList: any;

  constructor(
    private debitCardOperationService: DebitCardOpeartionsService,
    private commonService: CommonService
  ) {}
  ngOnInit() {
    this.getDropDowns();
  }

  private getDropDowns() {
    forkJoin({
      cardNetworkListResponse: this.debitCardOperationService
        .getCardNetworkList()
        .pipe(catchError((error) => of(error))),
      cardTypeResponse: this.debitCardOperationService
        .getCardTypeList()
        .pipe(catchError((error) => of(error))),
      walletTypeResponse: this.debitCardOperationService
        .getWalletTypeList()
        .pipe(catchError((error) => of(error))),
    }).subscribe((res: any) => {
      this.cardNetworkList = [...res.cardNetworkListResponse?.data];
      this.cardTypeList = [...res.cardTypeResponse?.data];
      this.requestedHistoryActions = ['Approved', 'Rejected'];
      this.walletTypeList = [...res.walletTypeResponse?.data];
    });
  }

  protected getRequestHistoryList() {
    this.debitCardOperationService
      .getRequestHistoryList(this.queryModel)
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.requestHistoryList = [...res?.data?.data];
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
    this.getRequestHistoryList();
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
      this.queryModel.cardType ||
      this.queryModel.cardNetworkType ||
      this.queryModel.walletType || 
      this.queryModel.name
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getRequestHistoryList();
      this.isExportButtonEnable = false;
    }
    op.hide();
  }

  onReset(op: OverlayPanel, event: Event) {
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
    this.queryModel = new RequestHistoryFilter(0, 10);
    this.getRequestHistoryList();
    this.isExportButtonEnable = true;
    op.hide();
  }

  onExport() {
    const model = this.queryModel;
    model.pageNumber = 0;
    model.pageSize = -1;
    this.debitCardOperationService
      .exportCardRequisitionHistory(model)
      .subscribe({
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
    const file = new File([blob], 'Card Requisition History Report' + '.xlsx', {
      type: 'application/vnd.ms.excel',
    });
    saveAs(file);
  }
}
