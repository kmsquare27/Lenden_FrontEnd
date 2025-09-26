import { Component, OnInit } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { DatePipe } from '@angular/common';
import saveAs from 'file-saver';
import { CbsReportService } from '../../cbs-report.service';
import {
  CbsReportResponse,
  ITrailBalance,
} from '../../cbs-report-response.model';
import { data } from "../trail-balance-form/trail-balance-form.component";
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';


@Component({
    selector: 'app-limit-config-form',
    templateUrl: './trail-balance-list.component.html',
    styleUrls: ['./trail-balance-list.component.scss'],
    standalone: false
})
export class TrailBalanceListComponent implements OnInit {
  responseData: CbsReportResponse | any;
  queryModel: ITrailBalance = new ITrailBalance(0,10);
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  rowsPerPageOptions = [10, 20, 30, 50, 100];
  first = 0;
  totalRecords: number = 0;
  rows: number = 10;
  listDataTemp: any[] = [];

  constructor(
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private cbsReportService: CbsReportService
  ) {}

  ngOnInit(): void {
    // this.activatedRoute.queryParams.subscribe((params) => {
    //   if (params['resData']) {
    //     const resData = JSON.parse(params['resData']);
    //     this.responseData = resData;
    //     this.totalRecords = this.responseData.data.data.length;
    //     this.listDataTemp = this.responseData.data.data;
    //   }
    // });

    this.responseData = data;
    this.totalRecords = this.responseData.data.data.length;
    this.listDataTemp = this.responseData.data.data;
  }

  onLazyLoad(event: any) {
    const startIndex = event.first;
    const endIndex = startIndex + event.rows;
    if (
      this.responseData &&
      this.responseData.data &&
      this.responseData.data.data
    ) {
      this.responseData.data.data = this.listDataTemp.slice(
        startIndex,
        endIndex
      );
      this.rows = event.rows;
    }
  }

  exportReport() {
    // let model = new IPayoutMerchantFilter(0, -1);
    // model.settlementStatus = true;
    this.queryModel.pageSize = -1;
    this.cbsReportService.exportGeneralLedger(this.queryModel).subscribe({
      next: (res: any) => {
        this.downloadFile(res);
        this.queryModel.pageSize = 10;
        if (res.body.responseCode !== 'S100000') {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
        }
      },
      error: (err: any) => {
        console.log(err);
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  downloadFile(res: any) {
    const fileName = 'Trail-Balance-Report';
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/vnd.ms.excel',
    });
    saveAs(file);
  }
}
