import { Component, OnInit } from '@angular/core';
import {
  ICardActivityObj,
  RequestHistoryFilter,
} from '../debit-card-operations-active-users.model';
import { DebitCardOpeartionsService } from '../../debit-card-opeartions.service';
import { catchError, forkJoin, of } from 'rxjs';
import { CommonService } from 'src/app/shared/services/common.service';
import saveAs from 'file-saver';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CardActivityStatusEnum } from 'src/app/shared/Entity/card-activity-status-enum';
import { Router } from '@angular/router';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';

@Component({
    selector: 'app-debit-card-operations-active-card-users-list',
    templateUrl: './debit-card-operations-active-card-users-list.component.html',
    styleUrls: ['./debit-card-operations-active-card-users-list.component.css'],
    standalone: false
})
export class DebitCardOperationsActiveCardUsersListComponent implements OnInit {
  requestHistoryList: ICardActivityObj[] = [];
  cardNetworkList: string[] = [];
  cardTypeList: string[] = [];
  queryModel: RequestHistoryFilter = new RequestHistoryFilter(0, 10);
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  totalSize: any;
  cardActivityActionsList: string[] = [];

  constructor(
    private debitCardOperationService: DebitCardOpeartionsService,
    private commonService: CommonService,
    private alertService: AlertService,
    private router: Router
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
      cardActivationResponse: this.debitCardOperationService
        .getCardActivationList()
        .pipe(catchError((error) => of(error))),
    }).subscribe((res: any) => {
      this.cardNetworkList = [...res.cardNetworkListResponse?.data];
      this.cardTypeList = [...res.cardTypeResponse?.data];
      this.cardActivityActionsList = [...res.cardActivationResponse?.data];
    });
  }

  protected getCardList() {
    this.debitCardOperationService.getCardList(this.queryModel).subscribe({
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

  redirectToRequestHistory(requestId: number | string): void {
    this.router.navigate(['/admin/debit-card-operations/request-history-list', requestId]);
  }

  loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getCardList();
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
      this.queryModel.cardActivityState
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getCardList();
    }
    op.hide();
  }

  onReset(op: OverlayPanel, event: Event) {
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
    this.queryModel = new RequestHistoryFilter(0, 10);
    this.getCardList();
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

  updateCardRequisitionStatus(event: any, cardActivityObj: ICardActivityObj) {
    const id = cardActivityObj?.id;
    const status = event?.value;
    if (id && status) {
      this.debitCardOperationService
        .cardActivityStatusUpdate(id, {
          cardActivityState: status,
        })
        .subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
          },
          error: (err: any) => {
            console.log(err);
          },
        });
    }
  }
}
