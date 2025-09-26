import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {CbsReportResponse} from "../../cbs-report-response.model";
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
// import { data } from "../balance-sheet-form/balance-sheet-form.component";


@Component({
    selector: 'app-limit-config-form',
    templateUrl: './balance-sheet-list.component.html',
    styleUrls: ['./balance-sheet-list.component.scss'],
    standalone: false
})
export class BalanceSheetListComponent implements OnInit {
  responseData: CbsReportResponse | any;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  rowsPerPageOptions = [10, 20, 30, 50, 100];
  first = 0;
  totalRecords: number = 0;
  rows: number = 10;
  listDataTemp: any[] = [];

  constructor(
    private activatedRoute: ActivatedRoute
  ) {
  }

  ngOnInit(): void {
    // this.activatedRoute.queryParams.subscribe((params) => {
    //   if (params['resData']) {
    //     const resData = JSON.parse(params['resData']);
    //     this.responseData = resData;
    //     this.totalRecords = this.responseData.data.data.length;
    //     this.listDataTemp = this.responseData.data.data;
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

}
