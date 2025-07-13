import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { LazyLoadEvent } from 'primeng/api';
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

  // Add these properties for data table display
  data: any[] = [];
  columnHeaders: any[] = [];
  columnNames: any[] = [];
  rows: any[] = [];
  colSize: any;
  noOfRows: any;
  rowsPerPageOptions = [10, 20, 30, 50, 100];
  first = 0;
  totalRecords: number = 0;
  rowss: number = 10;

  balanceSheetForm: FormGroup | any;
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

  // Add new properties for summary table
  summaryData: any[] = [];
  processedRows: any[] = [];
  totalIncome: number = 0;
  totalExpense: number = 0;
  netProfit: number = 0;

  // Remove these properties as they're not needed for simple table display
  // totalIncome = 0;
  // totalExpense = 0;
  // listLength = 0;
  // dataList: any = {
  //   data: {
  //     columnHeaders: [],
  //     data: [],
  //   },
  // };

  plainRows: any[] = [];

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
    this.selectedEndDate = yesterday;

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

    // Get current form values and format them for API
    const formValues = this.incomeStatementForm.value;
    const apiRequest = {
      startDate: this.formatDate(formValues.startDate),
      endDate: this.formatDate(formValues.endDate),
    };

    this.cbsReportService.getIncomeStatement(apiRequest).subscribe({
      next: (res: any) => {
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.isResponse = true;
          this.data = res.data;

          // Set up data for table display
          this.data = res.data.data;
          this.columnHeaders = res.data.columnHeaders;
          this.columnNames = this.columnHeaders.map(
            (column) => column.columnName
          );

          // Process the data to create summary and formatted rows
          this.processIncomeStatementData(this.data);

          this.colSize = this.columnNames.length;
          this.noOfRows = this.processedRows.length;

          // Restore form values to Date objects for display
          this.incomeStatementForm?.patchValue({
            startDate: this.selectedStartdate,
            endDate: this.selectedEndDate,
          });
        }
        // this.alertService.showCommonAlertMessage(
        //   res.responseMessage,
        //   res.responseCode
        // );
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  // Add this method for lazy loading
  protected loadData(event: LazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
  }

  // Add this method for formatting cell values
  formatCellValue(value: any, columnIndex: number): string {
    if (this.columnHeaders && this.columnHeaders[columnIndex]) {
      return this.columnHeaders[columnIndex].columnType === 'numeric'
        ? this.formatNumberWithFourDecimals(value)
        : value;
    }
    return value;
  }

  // New optimized method to process income statement data
  private processIncomeStatementData(value: any[]): void {
    this.processedRows = [];
    this.plainRows = [];
    this.summaryData = [];
    this.totalIncome = 0;
    this.totalExpense = 0;
    this.netProfit = 0;

    // Fill plainRows with all data rows (no totals)
    this.plainRows = value.map((item) => ({
      row: item.row,
    }));

    // Calculate totals for summary
    value.forEach((item) => {
      if (item.row[2] === 'Income') {
        this.totalIncome += Number(item.row[3] || 0);
      } else if (item.row[2] === 'Expense') {
        this.totalExpense += Number(item.row[3] || 0);
      }
    });
    this.netProfit = this.totalIncome - this.totalExpense;

    this.createSummaryData();
  }

  // New method to create summary data
  private createSummaryData(): void {
    this.summaryData = [
      {
        category: 'Total Income',
        amount: this.totalIncome,
        type: 'income',
      },
      {
        category: 'Total Expense',
        amount: this.totalExpense,
        type: 'expense',
      },
      {
        category: 'Net Profit',
        amount: this.netProfit,
        type: 'profit',
      },
    ];
  }

  // Enhanced download method with multiple sheets
  downloadXlsx() {
    const wb: XLSX.WorkBook = XLSX.utils.book_new();

    // Main Table Sheet (plainRows)
    const mainTableData = this.plainRows.map((item, idx) => {
      return {
        SL: idx + 1,
        ...this.columnNames.reduce((acc, col, i) => {
          acc[col] = item.row[i];
          return acc;
        }, {} as any),
      };
    });
    const mainWs: XLSX.WorkSheet = XLSX.utils.json_to_sheet(mainTableData);
    XLSX.utils.book_append_sheet(wb, mainWs, 'Income Statement');

    // Summary Sheet (summaryData)
    if (this.summaryData && this.summaryData.length > 0) {
      const summaryWs: XLSX.WorkSheet = XLSX.utils.json_to_sheet(
        this.summaryData
      );
      XLSX.utils.book_append_sheet(wb, summaryWs, 'Summary');
    }

    XLSX.writeFile(wb, 'income-statement.xlsx');
  }

  // Helper method to auto-size columns
  private autoSizeColumns(ws: XLSX.WorkSheet, lastRow: number): void {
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
  }
}
