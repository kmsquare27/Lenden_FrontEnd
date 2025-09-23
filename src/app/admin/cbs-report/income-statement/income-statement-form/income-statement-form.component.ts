import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import * as XLSX from 'xlsx';
import { ErrorMessage } from '../../../../shared/Entity/error-message.enum';
import { ResponseCodeEnum } from '../../../../shared/Entity/response.enum';
import { IIncomeStatement } from '../../cbs-report-response.model';
import { CbsReportService } from '../../cbs-report.service';

export let data: any;
@Component({
  selector: 'app-general-ledger-form',
  templateUrl: './income-statement-form.component.html',
  styleUrls: ['./income-statement-form.component.scss'],
})
export class IncomeStatementFormComponent implements OnInit {
  queryModel: IIncomeStatement = new IIncomeStatement(0, 10);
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

  private normalizeDate(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  ngOnInit(): void {
    const today = this.normalizeDate(new Date());
    const thirtyDaysAgo = this.normalizeDate(new Date());
    thirtyDaysAgo.setDate(today.getDate() - 30);

    this.maxToDate = today;
    this.maxFromDate = today;

    this.incomeStatementForm = this.formBuilder.group({
      startDate: [thirtyDaysAgo, [Validators.required]],
      endDate: [today, [Validators.required]],
    });

    this.formattedStartDate = this.formatDate(thirtyDaysAgo);
    this.formattedEndDate = this.formatDate(today);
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
    const startDate = this.normalizeDate(
      this.incomeStatementForm.get('startDate').value
    );
    const endDate = this.normalizeDate(
      this.incomeStatementForm.get('endDate').value
    );
    const today = this.normalizeDate(new Date());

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

    if (startDate && startDate > today) {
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

    if (endDate && endDate > today) {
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

    // Add all column headers to the data list
    this.dataList.data.columnHeaders = [...column];
    // console.log(this.dataList, value, column);

    let flag = true,
      incomeExistance = false;

    for (let i = 0; i < value.length; i++) {
      if (value[i].row[2] == 'Income') {
        // incomeorexpense is at index 2
        if (flag) {
          let data = [];
          for (let index = 0; index < value[i].row.length; index++) {
            const element = value[i].row[index];
            // console.log(element);
            data.push(element);
          }
          this.dataList.data.data.push({
            row: data,
          });
          flag = false;
        } else {
          let data = [];
          for (let index = 0; index < value[i].row.length; index++) {
            const element = value[i].row[index];
            // console.log(element);
            data.push(element);
          }
          this.dataList.data.data.push({
            row: data,
          });
        }
      }
      this.totalIncome += Number(value[i].row[3]); // balance is at index 3
      incomeExistance = true;
    }

    const income = value.find((item: any) => item.row[1].toLowerCase().includes('total income'));

    if (incomeExistance && income) {
      this.dataList.data.data.push({
        row: [null, null, null, null, 'Income Total', income.row[5]],
      });
    }

    let temp = true,
      expenseExistance = false;

    for (let i = 0; i < value.length; i++) {
      if (value[i].row[2] == 'Expense') {
        // incomeorexpense is at index 2
        if (temp) {
          let data = [];
          for (let index = 0; index < value[i].row.length; index++) {
            const element = value[i].row[index];
            // console.log(element);
            data.push(element);
          }
          this.dataList.data.data.push({
            row: data,
          });
          temp = false;
        } else {
          let data = [];
          for (let index = 0; index < value[i].row.length; index++) {
            const element = value[i].row[index];
            data.push(element);
          }
          this.dataList.data.data.push({
            row: data,
          });
        }
        this.totalExpense += Number(value[i].row[3]); // balance is at index 3
        expenseExistance = true;
      }
    }

    const expense = value.find((item: any) => item.row[1].toLowerCase().includes('total expense'));

    if (expenseExistance && expense) {
      this.dataList.data.data.push({
        row: [null, null, null, null, 'Expense Total', expense.row[5]],
      });
    }

    const profit = value.find((item: any) => item.row[1].toLowerCase().includes('net profit / (loss)'));
    if (this.listLength && profit) {
      this.dataList.data.data.push({
        row: [null, null, null, null, 'Net Profit', profit.row[5]],
      });
    }
    console.log(this.dataList);
  }
}
