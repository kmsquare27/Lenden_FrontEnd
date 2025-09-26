import { Component, Input, OnInit } from '@angular/core';
import { CommonService } from 'src/app/shared/services/common.service';
import { DebitCardOpeartionsService } from '../../debit-card-opeartions.service';
import {
  IConfiguredBankList,
  RequestHistoryFilter,
} from '../debit-card-operations-settings.model';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import saveAs from 'file-saver';
import { catchError, forkJoin, of } from 'rxjs';
import { AlertService } from 'src/app/shared/services/alert.service';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';

@Component({
    selector: 'app-debit-card-operations-settings-active-bank-list',
    templateUrl: './debit-card-operations-settings-active-bank-list.component.html',
    styleUrls: [
        './debit-card-operations-settings-active-bank-list.component.scss',
    ],
    standalone: false
})
export class DebitCardOperationsSettingsActiveBankListComponent
  implements OnInit
{
  @Input() configuredBankList: IConfiguredBankList[] = [];
  cardNetworkList: string[] = [];
  cardTypeList: string[] = [];
  bankList: string[] = [];
  queryModel: RequestHistoryFilter = new RequestHistoryFilter(0, 10);
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  // page = 1;
  totalSize = 0;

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
      bankListResponse: this.debitCardOperationService
        .getBankList()
        .pipe(catchError((error) => of(error))),
    }).subscribe((res: any) => {
      this.cardNetworkList = [...res.cardNetworkListResponse?.data];
      this.bankList = [...res.bankListResponse?.data];
    });
  }

  protected getList() {
    this.debitCardOperationService.query(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res?.data?.currentPage;
        this.queryModel.pageSize = res?.data?.pageSize;
        this.totalSize = res?.data?.totalItems;

        // this.configuredBankList = [...res?.data].map((elem) => {
        //   const modifiedElem = elem;
        //   modifiedElem.isActive = elem.isActive ? 'Active' : 'Inactive';
        //   return modifiedElem;
        // });
        this.configuredBankList = [...res?.data?.data];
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
    this.getList();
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
      this.queryModel.cardNetworkType ||
      this.queryModel.bankName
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
    this.queryModel = new RequestHistoryFilter(0, 10);
    this.getList();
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

  updateIsActive(event: any, bankInfo: IConfiguredBankList) {
    const newValue: boolean = event.value === 'Active' ? true : false;
    const id = bankInfo?.id;
    const data = {
      id: id,
    };

    if (id && bankInfo.cardNetworkType) {
      this.debitCardOperationService
        .submitBankActivityStateToMaker(
          id,
          { isActive: newValue, cardNetworkType: bankInfo.cardNetworkType },
          FeatureCodeEnum.BANK_ACTIVATION
        )
        .subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
          },
          error: (err: any) => {
            this.alertService.showCommonAlertMessage(
              err.error.responseMessage,
              err.error.responseCode
            );
          },
        });
    }
  }
}
