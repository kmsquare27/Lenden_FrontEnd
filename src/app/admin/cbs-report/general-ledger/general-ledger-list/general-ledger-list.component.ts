import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import saveAs from 'file-saver';
import {CbsReportResponse, IGeneralLedger} from "../../cbs-report-response.model";
// import { data } from '../general-ledger-form/general-ledger-form.component';
import { CbsReportService } from '../../cbs-report.service';
import {AlertService} from 'src/app/shared/services/alert.service';


@Component({
    selector: 'app-limit-config-form',
    templateUrl: './general-ledger-list.component.html',
    styleUrls: ['./general-ledger-list.component.scss'],
    standalone: false
})
export class GeneralLedgerListComponent implements OnInit {
  responseData: CbsReportResponse | any;
  queryModel: IGeneralLedger = new IGeneralLedger(0,10);

  rowsPerPageOptions = [10, 20, 30, 50, 100];
  first = 0;
  totalRecords: number = 0;
  rows: number = 10;
  listDataTemp: any[] = [];

  constructor(
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private cbsReportService: CbsReportService
  ) {
  }

  ngOnInit(): void {
    // this.activatedRoute.queryParams.subscribe((params) => {
    //   if (params['resData']) {
    //     const resData = JSON.parse(params['resData']);
    //     this.responseData = resData;
    //   }
    // });

    // this.responseData = data;
    // this.totalRecords = this.responseData.data.data.length;
    // this.listDataTemp = this.responseData.data.data;
  }

  onLazyLoad(event: any) {
    const startIndex = event.first;
    const endIndex = startIndex + event.rows;
    if (this.responseData && this.responseData.data && this.responseData.data.data) {
      this.responseData.data.data = this.listDataTemp.slice(startIndex, endIndex);
      this.rows = event.rows;
    }
  }
  
  exportReport() {
    // let model = new IPayoutMerchantFilter(0, -1);
    // model.settlementStatus = true;
    this.queryModel.pageSize = -1;
    this.cbsReportService.exportGeneralLedger(this.queryModel)
      .subscribe({
        next: (res: any) => {
          this.downloadFile(res);
          this.queryModel.pageSize = 10;
          if (res.body.responseCode !== 'S100000') {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          }
        },
        error: (err: any) => {
          console.log(err);
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        },
      });
  }

  downloadFile(res: any) {
    const fileName = 'General-Ledger-Report';
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], fileName + '.xlsx', { type: 'application/vnd.ms.excel' });
    saveAs(file);
  }

}
