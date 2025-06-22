import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CbsReportService } from '../../cbs-report.service';
import { LazyLoadEvent } from 'primeng/api';
import { DatePipe } from '@angular/common';
import * as saveAs from 'file-saver';
import { CommonService } from 'src/app/shared/services/common.service';
import { ResponseCodeEnum } from '../../../../shared/Entity/response.enum';
import { ErrorMessage } from '../../../../shared/Entity/error-message.enum';
import { IIncomeStatement } from '../../cbs-report-response.model';
import * as XLSX from 'xlsx';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';

export let data: any;
@Component({
  selector: 'app-general-ledger-form',
  templateUrl: './income-statement-form.component.html',
  styleUrls: ['./income-statement-form.component.scss'],
})
export class IncomeStatementFormComponent implements OnInit {
  queryModel: IIncomeStatement = new IIncomeStatement(0,10);
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  maxDate: any;
  minDate: any;

  balanceSheetForm: FormGroup | any;
  data: any;
  endDate: IIncomeStatement | any;
  isResponse: boolean = false;

  formattedDate: string = '';
  selectedStartdate: any;
  selectedEndDate: any;

  balanceSheetList: any[] = [];
  isLoading = false;

  predicate = 'id';
  ascending = true;

  totalSize = 0;
  selectedItems: any = [];

  isExportable: boolean = false;

  fromDate: any = new Date();
  toDate: any = new Date();

  incomeStatementForm: FormGroup | any;

  formattedStartDate: string = '';

  formattedEndDate: string = '';

  glAccountlist: any[] = [];

  today: Date = new Date();

  totalIncome = 0;
  totalExpense = 0;
  listLength = 0;

  dataList: any = {
    data: {
      columnHeaders: [],
      data: [],
    },
  };

  constructor(
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private alertService: AlertService,
    private commonService: CommonService,
    private cbsReportService: CbsReportService,
    private formBuilder: FormBuilder,
    private datePipe: DatePipe
  ) {}

  ngOnInit(): void {
    const today = new Date();
    const thirtyDaysAgo = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    thirtyDaysAgo.setDate(today.getDate() - 30);

    this.maxToDate = today;
    this.maxFromDate = today;

    this.incomeStatementForm = this.formBuilder.group({
      startDate: [thirtyDaysAgo, [Validators.required]],
      endDate: [yesterday, [Validators.required]],
    });

    this.formattedStartDate = this.formatDate(thirtyDaysAgo);
    this.formattedEndDate = this.formatDate(yesterday);
    this.selectedStartdate = thirtyDaysAgo;
    this.selectedEndDate = today;

    // Trigger initial search
    setTimeout(() => {
      this.searchIncomeStatement();
    });
  }

  initiateForm() {
    this.incomeStatementForm = this.formBuilder.group({
      endDate: ['', [Validators.required]],
      startDate: ['', [Validators.required]],
    });
  }

  onDateSelect($event: any, type: string) {
    const selectedDateTime = new Date($event);
    this.selectedStartdate = this.incomeStatementForm?.value.startDate;
    this.selectedEndDate = this.incomeStatementForm?.value.endDate;

    if (!isNaN(selectedDateTime.getTime())) {
      if (type.toLowerCase() == 'start') {
        this.formattedStartDate = this.formatDate(selectedDateTime);
        this.minToDate = new Date(this.formattedStartDate);
      } else if (type.toLowerCase() == 'end') {
        this.formattedEndDate = this.formatDate(selectedDateTime);
      }
    }
  }

  private formatDate(date: Date): string {
    return this.datePipe.transform(date, 'yyyy-MM-dd') || '';
  }

  checkDateValidity() {
    const startDate = this.incomeStatementForm.get('startDate').value;
    const endDate = this.incomeStatementForm.get('endDate').value;

    if (startDate && endDate && startDate > endDate) {
      this.incomeStatementForm
        .get('startDate')
        .setErrors({ greaterThanEndDate: true });
      this.incomeStatementForm
        .get('endDate')
        .setErrors({ lessThanStartDate: true });

      this.alertService.showCommonAlertMessage(
        ErrorMessage.GREATER_THAN_END_DATE,
        ResponseCodeEnum.DATE_ERROR
      );
    } else {
      this.incomeStatementForm.get('startDate').setErrors(null);
      this.incomeStatementForm.get('endDate').setErrors(null);
    }

    if (startDate && startDate > this.today) {
      this.incomeStatementForm
        .get('startDate')
        .setErrors({ greaterThanToday: true });
      this.alertService.showCommonAlertMessage(
        ErrorMessage.START_DATE_GREATER_THAN_TODAY,
        ResponseCodeEnum.DATE_ERROR
      );
    } else {
      this.incomeStatementForm.get('startDate').setErrors(null);
    }

    if (endDate && endDate > this.today) {
      this.incomeStatementForm
        .get('endDate')
        .setErrors({ greaterThanToday: true });
      this.alertService.showCommonAlertMessage(
        ErrorMessage.END_DATE_GREATER_THAN_TODAY,
        ResponseCodeEnum.DATE_ERROR
      );
    } else {
      this.incomeStatementForm.get('endDate').setErrors(null);
    }
  }

  searchIncomeStatement() {
    this.checkDateValidity();

    if (this.incomeStatementForm?.invalid) {
      return;
    }

    this.incomeStatementForm?.patchValue({
      startDate: this.formattedStartDate,
      endDate: this.formattedEndDate,
    });

    this.cbsReportService
      .getIncomeStatement(this.incomeStatementForm?.value)
      .subscribe({
        next: (res: any) => {
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.isResponse = true;
            this.data = res;
            this.listLength = res.data.data.length;
            this.getDataList();
            this.incomeStatementForm?.patchValue({
              startDate: this.selectedStartdate,
              endDate: this.selectedEndDate,
            });
          }
          this.alertService.showCommonAlertMessage(
            res.responseMessage,
            res.responseCode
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

  downloadXlsx() {
    const data = document.getElementById('incomeStatementTable')!;
    if (data) {
      const ws: XLSX.WorkSheet = XLSX.utils.table_to_sheet(data);

      const columnIndex = 3;
      const lastRow = XLSX.utils.decode_range(ws['!ref'] || 'A1').e.r;

      for (let rowIndex = 1; rowIndex <= lastRow; rowIndex++) {
        const cellRef = XLSX.utils.encode_cell({ r: rowIndex, c: columnIndex });
        ws[cellRef].z = '0.00';
      }

      ws['!cols'] = [] as XLSX.ColInfo[];

      const rangeEnd = ws['!ref']
        ? ws['!ref'].split(':')[1].charCodeAt(0) - 65 + 1
        : 0;
      for (let colIndex = 0; colIndex < rangeEnd; colIndex++) {
        const contentWidths: number[] = [];
        for (let rowIndex = 0; rowIndex <= lastRow; rowIndex++) {
          const cellRef = XLSX.utils.encode_cell({ r: rowIndex, c: colIndex });
          const cellContent = ws[cellRef]?.v?.toString() || '';
          const cellWidth = cellContent.length || 0;
          contentWidths.push(cellWidth);
        }
        const maxWidth = Math.max(...contentWidths, 12);
        ws['!cols'][colIndex] = { wch: maxWidth } as XLSX.ColInfo;
      }

      const wb: XLSX.WorkBook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'incomeStatementTable');
      XLSX.writeFile(wb, 'income-statement-sheet.xlsx');
    } else {
      console.error('Table element not found.');
    }
  }

  makeDataListEmpty() {
    this.dataList = {
      data: {
        columnHeaders: [],
        data: [],
      },
    };
    this.totalExpense = 0;
    this.totalIncome = 0;
  }

  getDataList() {
    this.makeDataListEmpty();
    const value = this.data.data.data;
    const column = this.data.data.columnHeaders;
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
      if (value[i].row[0] == 'Income') {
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
        row: ['Income Total', null, null, null, null, this.totalIncome],
      });
    }

    let temp = true,
      expenseExistance = false;

    for (let i = 0; i < value.length; i++) {
      if (value[i].row[0] == 'Expense') {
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

    if (expenseExistance) {
      this.dataList.data.data.push({
        row: ['Expense Total', null, null, null, null, this.totalExpense],
      });
    }

    if (this.listLength) {
      this.dataList.data.data.push({
        row: [
          'Net Profit',
          null,
          null,
          null,
          null,
          this.totalIncome - this.totalExpense,
        ],
      });
    }
  }
}
