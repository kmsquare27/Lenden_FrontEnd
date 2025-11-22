import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import saveAs from 'file-saver';
import { CbsReportService } from '../../cbs-report.service';
import {
  CbsReportResponse,
  IIncomeStatement,
} from '../../cbs-report-response.model';
import { data } from '../income-statement-form/income-statement-form.component';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';

@Component({
  selector: 'app-income-statement-list',
  standalone: false, // Ensure this is set to false
  templateUrl: './income-statement-list.component.html',
  styleUrls: ['./income-statement-list.component.scss'],
})
export class IncomeStatementListComponent implements OnInit {
  responseData: CbsReportResponse | any;
  queryModel: IIncomeStatement = new IIncomeStatement(0, 10);
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  totalIncome = 0;
  totalExpense = 0;

  dataList: any = {
    data: {
      columnHeaders: [],
      data: [],
    },
  };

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
    this.getDataList();
  }

  getDataList() {
    const value = data.data.data;
    const column = data.data.columnHeaders;
    let balanceTypeColumn;

    for (let i = 0; i < column.length; i++) {
      if (column[i].columnName != 'incomeorexpense') {
        this.dataList.data.columnHeaders.push(column[i]);
      } else {
        balanceTypeColumn = column[i];
      }
    }

    this.dataList.data.columnHeaders.unshift(balanceTypeColumn);

    let flag = true,
      incomeExistance = false;

    for (let i = 0; i < value.length; i++) {
      if (value[i].row[2] == 'Income') {
        if (flag) {
          this.dataList.data.data.push({
            row: [
              value[i].row[0],
              value[i].row[1],
              value[i].row[2],
              value[i].row[3],
              value[i].row[4],
              value[i].row[5],
            ],
          });
          flag = false;
        } else {
          this.dataList.data.data.push({
            row: [
              null,
              value[i].row[1],
              value[i].row[2],
              value[i].row[3],
              value[i].row[4],
              value[i].row[5],
            ],
          });
        }
        this.totalIncome += Number(value[i].row[5]);
        incomeExistance = true;
      }
    }

    if (incomeExistance) {
      this.dataList.data.data.push({
        row: ['Total Income', null, null, null, null, this.totalIncome],
      });
    }

    let temp = true,
      expenseExistance = false;

    for (let i = 0; i < value.length; i++) {
      if (value[i].row[2] == 'Expense') {
        if (temp) {
          this.dataList.data.data.push({
            row: [
              value[i].row[0],
              value[i].row[1],
              value[i].row[2],
              value[i].row[3],
              value[i].row[4],
              value[i].row[5],
            ],
          });
          temp = false;
        } else {
          this.dataList.data.data.push({
            row: [
              null,
              value[i].row[1],
              value[i].row[2],
              value[i].row[3],
              value[i].row[4],
              value[i].row[5],
            ],
          });
        }
        this.totalExpense += Number(value[i].row[5]);
        expenseExistance = true;
      }
    }

    // if (expenseExistance) {
    //   this.dataList.data.data.push({
    //     row: ['Total Expense', null, null, null, null, this.totalExpense],
    //   });
    // }

    // this.dataList.data.data.push({
    //   row: [
    //     'Net Profit',
    //     null,
    //     null,
    //     null,
    //     null,
    //     this.totalIncome - this.totalExpense,
    //   ],
    // });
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
    const fileName = 'Income-Statement-Report';
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/vnd.ms.excel',
    });
    saveAs(file);
  }
}
