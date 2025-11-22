import { Component, OnInit } from '@angular/core';
import {
  IRequestHistory,
  RequestHistoryFilter,
} from '../debit-card-operations-pending-request.model';
import { DebitCardOpeartionsService } from '../../debit-card-opeartions.service';
import { catchError, forkJoin, of } from 'rxjs';
import { CommonService } from 'src/app/shared/services/common.service';
import saveAs from 'file-saver';
import { CardRequisitionStatusEnum } from 'src/app/shared/Entity/card-requisition-status-enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';

@Component({
    selector: 'app-debit-card-opeartions-request-history-list',
    templateUrl: './debit-card-opeartions-pending-request-list.component.html',
    styleUrls: ['./debit-card-opeartions-pending-request-list.component.scss'],
    standalone: false
})
export class DebitCardOpeartionsPendingRequestListComponent implements OnInit {
  requestHistoryList: IRequestHistory[] = [];
  requestedHistoryActions: { [key: string]: CardRequisitionStatusEnum } = {};
  cardNetworkList: string[] = [];
  cardTypeList: string[] = [];
  queryModel: RequestHistoryFilter = new RequestHistoryFilter(0, 10);
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  totalSize: any;
  requestedHistoryOptionsArray: string[] = [];
  remarks: any;
  showModal: boolean = false;
  selectedRequisition: any;

  constructor(
    private debitCardOperationService: DebitCardOpeartionsService,
    private commonService: CommonService,
    private alertService: AlertService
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
    }).subscribe((res: any) => {
      this.cardNetworkList = [...res.cardNetworkListResponse?.data];
      this.cardTypeList = [...res.cardTypeResponse?.data];
      this.requestedHistoryOptionsArray = Object.keys(
        CardRequisitionStatusEnum
      );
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
      this.queryModel.name
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getRequestHistoryList();
    }
    op.hide();
  }

  onReset(op: OverlayPanel, event: Event) {
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
    this.queryModel = new RequestHistoryFilter(0, 10);
    this.getRequestHistoryList();
    op.hide();
  }

  onExport() {
    const model = this.queryModel;
    model.pageNumber = 0;
    model.pageSize = -1;
    // this.debitCardOperationService.exportTransactionHistory(model).subscribe({
    //   next: (res: any) => {
    //     console.log(res);
    //     this.downloadFile(res)
    //     this.queryModel.pageSize = 10;
    //   },
    //   error: (err: any) => {
    //     console.log(err);
    //   }
    // })
  }

  downloadFile(res: any) {
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], 'Request History Report' + '.xlsx', {
      type: 'application/vnd.ms.excel',
    });
    saveAs(file);
  }

  setSelectedRequisition(event: any, requestHistory: IRequestHistory) {
    if (requestHistory?.requestId) {
      this.selectedRequisition = requestHistory;
    }

    const value = event.value;
    const status = (<any>CardRequisitionStatusEnum)[value];

    if (status !== 'REJECTED_FROM_POCKET_ADMIN' && requestHistory?.requestId) {
      this.debitCardOperationService
        .cardRequisitionStatusUpdate({
          requestId: requestHistory.requestId,
          cardRequisitionStatus: status,
          remarks: this.remarks,
        })
        .subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.requestHistoryList = this.requestHistoryList.filter(
              (elem) => elem.requestId !== requestHistory.requestId
            );
          },
          error: (err: any) => {
            console.log(err);
          },
        });
    } else {
      this.showModal = true;
    }
  }

  updateCardRequisitionStatus() {
    this.debitCardOperationService
      .cardRequisitionStatusUpdate({
        requestId: this.selectedRequisition.requestId,
        cardRequisitionStatus: 'REJECTED_FROM_POCKET_ADMIN',
        remarks: this.remarks,
      })
      .subscribe({
        next: (res: any) => {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
          this.showModal = false;
          this.remarks = '';
          this.requestHistoryList = this.requestHistoryList.filter(
            (elem) =>
              elem.requestId !== this.selectedRequisition.requestId.requestId
          );
        },
        error: (err: any) => {
          console.log(err);
        },
      });
  }
}
