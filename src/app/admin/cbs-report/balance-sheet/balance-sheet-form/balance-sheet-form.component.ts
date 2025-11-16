import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import * as XLSX from 'xlsx';
import { ResponseCodeEnum } from '../../../../shared/Entity/response.enum';
import { IBalanceSheet } from '../../cbs-report-response.model';
import { CbsReportService } from '../../cbs-report.service';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';

interface BalanceEntry {
  glcode: string;
  name: string;
  balance: number;
}

@Component({
  selector: 'app-general-ledger-form',
  templateUrl: './balance-sheet-form.component.html',
  styleUrls: ['./balance-sheet-form.component.scss'],
})
export class BalanceSheetFormComponent implements OnInit {
  queryModel: IBalanceSheet = new IBalanceSheet(0, 10);
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  balanceSheetForm: FormGroup | any;
  data: any;
  rows: any[] = [];
  endDate: IBalanceSheet | any;
  isResponse: boolean = false;

  formattedDate: string = '';
  selecteddate: any;
  isLoading = false;

  predicate = 'id';
  ascending = true;

  isExportable: boolean = false;

  totalAsset: number = 0;
  totalLiability: number = 0;
  totalEquity: number = 0;
  totalIncome: number = 0;
  totalExpense: number = 0;
  listLength = 0;

  assets: any[] = [];
  expense: any[] = [];
  liabilities: any[] = [];

  dataList: any = {};
  maxFromDate = new Date();
  totalAssetExpense :number = 0;
  income: any[] = [];
  totalLiabilityIncome :number = 0;

  constructor(
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private cbsReportService: CbsReportService,
    private datePipe: DatePipe
  ) {}

  ngOnInit() {
    this.initiateForm();
    this.setTodayDateAndSearch();
  }
  setTodayDateAndSearch() {
    const today = new Date();
    this.selecteddate = today;
    this.formattedDate = this.formatDate(today);

    this.searchBalanceSheet();
  }

  downloadXlsx() {
    if (!this.data || !this.data.data) {
      this.alertService.showCommonAlertMessage('No data to export.');
      return;
    }

    const assetData = this.data.data.asset.data;
    const liabilityData = this.data.data.liability.data;
    // const expenseData = this.data.data.expense.data;
    // const incomeData = this.data.data.income.data;

    const excelData = [];

    excelData.push([
      'Balance Type',
      'GL Code',
      'Name',
      'Type',
      'Balance',
      '',
      'Balance Type',
      'GL Code',
      'Name',
      'Type',
      'Balance',
    ]);

    const maxRows = Math.max(assetData.length, liabilityData.length); // expenseData.length, incomeData.length);

    for (let i = 0; i < maxRows; i++) {
      const assetRow =
        i < assetData.length ? assetData[i].row : ['', '', '', '', ''];
      // const expenseRow =
      //   i < expenseData.length ? expenseData[i].row : ['', '', '', ''];
      const liabilityRow =
        i < liabilityData.length ? liabilityData[i].row : ['', '', '', '', ''];
      // const incomeRow =
      //   i < incomeData.length ? incomeData[i].row : ['', '', '', ''];

      const assetBalance = assetRow[3] ? Number(assetRow[3]) : null;
      // const expenseBalance = expenseRow[3] ? Number(expenseRow[3]) : null;
      const liabilityBalance = liabilityRow[3] ? Number(liabilityRow[3]) : null;
      // const incomeBalance = incomeRow[3] ? Number(incomeRow[3]) : null;

      // Check if rows are headers and append (Header) to name
      const isAssetHeader = assetRow[4] === 'Header';
      const isLiabilityHeader = liabilityRow[4] === 'Header';

      const assetName = assetRow[1] || '';
      const liabilityName = liabilityRow[1] || '';
      const assetAccountType = assetRow[4] || '';
      const liabilityAccountType = liabilityRow[4] || '';

      excelData.push([
        assetRow[2] || '',
        assetRow[0] || '',
        assetName,
        assetAccountType,
        assetBalance,
        '||', // Separator
        liabilityRow[2] || '',
        liabilityRow[0] || '',
        liabilityName,
        liabilityAccountType,
        liabilityBalance
        // '||', // Separator
        // expenseRow[2] || '',
        // expenseRow[0] || '',
        // expenseRow[1] || '',
        // expenseBalance,
        // '||', // Separator
        // incomeRow[2] || '',
        // incomeRow[0] || '',
        // incomeRow[1] || '',
        // incomeBalance
      ]);
    }

    const totalAsset = assetData.reduce(
      (sum: number, row: any) => (row?.row?.[4] === 'Header' ? sum : sum + Number(row.row[3])),
      0
    );
    // const totalExpense = expenseData.reduce(
    //   (sum: number, row: any) => sum + Number(row.row[3]),
    //   0
    // );
    const totalLiability = liabilityData.reduce(
      (sum: number, row: any) => (row?.row?.[4] === 'Header' ? sum : sum + Number(row.row[3])),
      0
    );
    // const totalIncome = incomeData.reduce(
    //   (sum: number, row: any) => sum + Number(row.row[3]),
    //   0
    // );

    // const totalLiabilityIncome = totalLiability + totalIncome;
    // const totalAssetsExpense = totalAsset + totalExpense;

    excelData.push([
      'Asset Total',
      '',
      '',
      '',
      totalAsset,
      '',
      'Liability Total',
      '',
      '',
      '',
      totalLiability
      // '',
      // 'Expense Total',
      // '',
      // '',
      // totalExpense,
      // '',
      // 'Income Total',
      // '',
      // '',
      // totalIncome,
    ]);

    // excelData.push([
    //   '',
    //   '',
    //   '',
    //   '',
    //   '',
    //   "Assets & Expense",
    //   '',
    //   '',
    //   totalAssetsExpense,
    // ]);

    // excelData.push([
    //   '',
    //   '',
    //   '',
    //   '',
    //   '',
    //   "Liability & Income",
    //   '',
    //   '',
    //   totalLiabilityIncome,
    // ]);

    const ws: XLSX.WorkSheet = XLSX.utils.aoa_to_sheet(excelData);

    const colWidths = [
      { wch: 20 },  // Balance Type
      { wch: 15 },  // GL Code
      { wch: 30 },  // Name
      { wch: 15 },  // Type
      { wch: 15 },  // Balance
      { wch: 5 },   // Separator
      { wch: 20 },  // Balance Type
      { wch: 15 },  // GL Code
      { wch: 30 },  // Name
      { wch: 15 },  // Type
      { wch: 15 },  // Balance
    ];
    ws['!cols'] = colWidths;

    const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');
    for (let rowIdx = 1; rowIdx <= range.e.r; rowIdx++) {
      const leftBalanceCell = XLSX.utils.encode_cell({ r: rowIdx, c: 4 });
      if (ws[leftBalanceCell]) {
        ws[leftBalanceCell].z = '#,##0.00';
        ws[leftBalanceCell].t = 'n';
      }

      const rightBalanceCell = XLSX.utils.encode_cell({ r: rowIdx, c: 10 });
      if (ws[rightBalanceCell]) {
        ws[rightBalanceCell].z = '#,##0.00';
        ws[rightBalanceCell].t = 'n';
      }
    }

    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Balance Sheet');
    XLSX.writeFile(wb, 'balance-sheet.xlsx');
  }

  initiateForm() {
    this.balanceSheetForm = new FormGroup({
      endDate: new FormControl('', [Validators.required]),
    });
  }

  searchBalanceSheet() {
    this.balanceSheetForm?.patchValue({
      endDate: this.formattedDate,
    });

    this.cbsReportService
      .getFineractBalanceSheet(this.balanceSheetForm?.value)
      .subscribe({
        next: (res: any) => {
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.isResponse = true;
            this.data = res;
            this.getDataList();
            this.balanceSheetForm?.patchValue({
              endDate: this.selecteddate,
            });
          }
        },
        error: (err: any) => {
          console.log(err);
        },
      });
  }

  onDateSelect($event: any) {
    const selectedDateTime = new Date($event);
    this.selecteddate = selectedDateTime;

    if (!isNaN(selectedDateTime.getTime())) {
      this.formattedDate = this.formatDate(selectedDateTime);
    }
  }

  private formatDate(date: Date): string {
    return this.datePipe.transform(date, 'yyyy-MM-dd') || '';
  }

  makeDataListEmpty() {
    this.dataList = {
      data: {
        columnHeaders: [],
        data: [],
      },
    };
    this.totalAsset = 0;
    this.totalLiability = 0;
    this.totalEquity = 0;
  }

  getDataList() {
    this.assets = this.data.data.asset.data;
    // this.expense = this.data.data.expense.data;
    this.liabilities = this.data.data.liability.data;
    // this.income = this.data.data.income.data;

    this.totalAsset = this.assets.reduce(
      (sum, item) => (this.isHeaderRow(item) ? sum : sum + Number(item.row[3])),
      0
    );
    // this.totalExpense = this.expense.reduce(
    //   (sum, item) => sum + Number(item.row[3]),
    //   0
    // );
    this.totalLiability = this.liabilities.reduce(
      (sum, item) => (this.isHeaderRow(item) ? sum : sum + Number(item.row[3])),
      0
    );
    // this.totalIncome= this.income.reduce(
    //   (sum, item) => sum + Number(item.row[3]),
    //   0
    // );
    // this.totalAssetExpense = this.totalAsset + this.totalExpense;
    // this.totalLiabilityIncome = this.totalLiability + this.totalIncome;
    this.isExportable = this.assets.length > 0 || this.liabilities.length > 0; // || this.expense.length > 0 || this.income.length > 0;
  }

  // processSection(sectionKey: string, balanceType: string) {
  //   const sectionData = this.data.data[sectionKey].data;
  //   if (sectionData.length === 0) return;

  //   let isFirstRow = true;
  //   for (const rowData of sectionData) {
  //     const row = rowData.row;
  //     // Reorder row: [balancetype, glcode, name, balance]
  //     const newRow = [row[2], row[0], row[1], row[3]];
  //     if (isFirstRow) {
  //       this.dataList.data.data.push({ row: newRow });
  //       isFirstRow = false;
  //     } else {
  //       this.dataList.data.data.push({ row: [null, row[0], row[1], row[3]] });
  //     }
  //     // Update the respective total
  //     switch (balanceType) {
  //       case 'Assets':
  //         this.totalAsset += Number(row[3]);
  //         break;
  //       case 'Expense':
  //         this.totalExpense += Number(row[3]);
  //         break;
  //       case 'Liability':
  //         this.totalLiability += Number(row[3]);
  //         break;
  //       case 'Income':
  //         this.totalIncome += Number(row[3]);
  //         break;
  //       case 'Equity':
  //         this.totalEquity += Number(row[3]);
  //         break;
  //     }
  //   }

  //   switch (balanceType) {
  //     case 'Assets':
  //       this.dataList.data.data.push({
  //         row: ['Asset Total', null, null, this.totalAsset],
  //       });
  //       break;
  //     case 'Expense':
  //       this.dataList.data.data.push({
  //         row: ['Expense Total', null, null, this.totalExpense],
  //       });
  //       break;
  //     case 'Liability':
  //       this.dataList.data.data.push({
  //         row: ['Liability Total', null, null, this.totalLiability],
  //       });
  //       break;
  //     case 'Income':
  //       this.dataList.data.data.push({
  //         row: ['Liability Total', null, null, this.totalLiability],
  //       });
  //       break;
  //     case 'Equity':
  //       this.dataList.data.data.push({
  //         row: ['Equity Total', null, null, this.totalEquity],
  //       });
  //       break;
  //   }
  // }
  isTotalRow(rowData: any): boolean {
    const firstCell = rowData.row[0];
    return (
      firstCell === 'Asset Total' ||
      // firstCell === 'Income Total' ||
      // firstCell === 'Expense Total' ||
      firstCell === 'Liability Total' ||
      firstCell === 'Equity Total'
    );
  }

  isHeaderRow(rowData: any): boolean {
    // Check if accounttype (index 4) is "Header"
    return rowData.row[4] === 'Header';
  }
}
