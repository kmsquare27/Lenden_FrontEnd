import { Component, OnInit } from '@angular/core';
import { DebitCardOpeartionsService } from '../../debit-card-opeartions.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Router } from '@angular/router';
import { DebitCardDashboardFilter } from '../dashboard.model';
import { catchError, forkJoin, of } from 'rxjs';
import { LazyLoadEvent } from 'primeng/api';
import * as saveAs from 'file-saver';

@Component({
  selector: 'app-debit-card-dashboard',
  templateUrl: './debit-card-dashboard.component.html',
  styleUrls: ['./debit-card-dashboard.component.css'],
})
export class DebitCardDashboardComponent implements OnInit {
  // requestHistoryList: ICardActivityObj[] = [];
  cardNetworkList: string[] = [];
  bankList: string[] = [];
  queryModel: DebitCardDashboardFilter = new DebitCardDashboardFilter(0, 10);
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  totalSize: any;
  cardActivityActionsList: string[] = [];
  dashBoardAdminData: any;
  dashBoardBankData: any;
  dashBoardTransactionData: any;

  constructor(
    private debitCardOperationService: DebitCardOpeartionsService,
    private commonService: CommonService,
    private alertService: AlertService
  ) {}
  ngOnInit() {
    this.getDropDowns();
    this.getDebitCardDashboardData();
  }

  private getDropDowns() {
    forkJoin({
      bankListResponse: this.debitCardOperationService
        .getBankList()
        .pipe(catchError((error) => of(error))),
    }).subscribe((res: any) => {
      this.bankList = [...res.bankListResponse?.data];
    });
  }

  protected getDebitCardDashboardData() {
    this.debitCardOperationService.getDashboardData(this.queryModel).subscribe({
      next: (res: any) => {
        this.dashBoardAdminData = [
          ...res?.data?.combineAdminPortalAndBankInfo?.adminPortalApprovalInfo
            ?.dashboardBaseAmountResponseList,
        ];
        this.dashBoardBankData = [
          ...res?.data?.combineAdminPortalAndBankInfo?.bankApprovalInfo
            ?.dashboardBaseAmountResponseList,
        ];
        this.dashBoardTransactionData = [
          ...res?.data?.transactionHistoryInfo?.dashboardBaseAmountResponseList,
        ];

        this.modifyDashboardTransactionData();
      },
      error: (err: any) => {
        console.log(err);
      },
    });
  }

  private modifyDashboardTransactionData() {
    this.dashBoardTransactionData.forEach((elem: any) => {
      switch (elem.name) {
        case 'Success Rate':
          elem.amount = elem.amount + '%';
          break;
        case 'Bank Approval Rate':
          elem.amount = elem.amount + '%';
          break;
      }
    });
  }

  onFilter() {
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
      this.queryModel.bankName ||
      this.queryModel.fromDate ||
      this.queryModel.toDate
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getDebitCardDashboardData();
    }
  }

  onReset() {
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
    this.queryModel = new DebitCardDashboardFilter(0, 10);
    this.getDebitCardDashboardData();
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
}
