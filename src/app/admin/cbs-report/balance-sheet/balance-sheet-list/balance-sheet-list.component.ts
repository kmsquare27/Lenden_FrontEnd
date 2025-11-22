import { Component } from '@angular/core';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';

import { CbsReportResponse } from '../../cbs-report-response.model';

@Component({
  selector: 'app-limit-config-form',
  templateUrl: './balance-sheet-list.component.html',
  styleUrls: ['./balance-sheet-list.component.scss'],
  standalone: false,
})
export class BalanceSheetListComponent {
  responseData: CbsReportResponse | any;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  rowsPerPageOptions = [10, 20, 30, 50, 100];
  first = 0;
  totalRecords: number = 0;
  rows: number = 10;
  listDataTemp: any[] = [];

  constructor() {}

  onLazyLoad(event: any) {
    const startIndex = event.first;
    const endIndex = startIndex + event.rows;
    if (this.responseData && this.responseData.data && this.responseData.data.data) {
      this.responseData.data.data = this.listDataTemp.slice(startIndex, endIndex);
      this.rows = event.rows;
    }
  }
}
