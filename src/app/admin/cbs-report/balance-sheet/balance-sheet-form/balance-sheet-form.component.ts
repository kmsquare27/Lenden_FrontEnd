import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { Workbook } from 'exceljs';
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
    standalone: false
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
    private commonService: CommonService,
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

  async exportToExcel() {
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet('Balance Sheet');

    const excelData: any[] = [];

    excelData.push([
      'Asset',
      'Code',
      'Account Name',
      'Balance',
      '',
      'Liability',
      'Code',
      'Account Name',
      'Balance',
    ]);

    const assetData = this.assets.map((asset: any) => ({
      row: [
        'Asset',
        asset.glcode,
        asset.name,
        this.formatNumberWithFourDecimals(asset.balance),
      ],
    }));

    const liabilityData = this.liabilities.map((liability: any) => ({
      row: [
        'Liability',
        liability.glcode,
        liability.name,
        this.formatNumberWithFourDecimals(liability.balance),
      ],
    }));

    const maxRows = Math.max(assetData.length, liabilityData.length);

    for (let i = 0; i < maxRows; i++) {
      const leftRow = assetData[i]?.row || ['', '', '', ''];
      const rightRow = liabilityData[i]?.row || ['', '', '', ''];
      excelData.push([
        leftRow[0],
        leftRow[1],
        leftRow[2],
        leftRow[3],
        '',
        rightRow[0],
        rightRow[1],
        rightRow[2],
        rightRow[3],
      ]);
    }

    const totalAsset = assetData.reduce(
      (sum: number, row: any) => sum + Number(row.row[3]),
      0
    );
    const totalLiability = liabilityData.reduce(
      (sum: number, row: any) => sum + Number(row.row[3]),
      0
    );

    excelData.push([
      'Asset Total',
      '',
      '',
      totalAsset,
      '',
      'Liability Total',
      '',
      '',
      totalLiability
    ]);

    // Add data to worksheet
    excelData.forEach((row, index) => {
      const excelRow = worksheet.addRow(row);
      
      // Format number columns (4th and 9th columns)
      if (index > 0) { // Skip header row
        const leftBalanceCell = excelRow.getCell(4);
        const rightBalanceCell = excelRow.getCell(9);
        
        if (leftBalanceCell.value && typeof leftBalanceCell.value === 'number') {
          leftBalanceCell.numFmt = '#,##0.00';
        }
        
        if (rightBalanceCell.value && typeof rightBalanceCell.value === 'number') {
          rightBalanceCell.numFmt = '#,##0.00';
        }
      }
    });

    // Set column widths
    worksheet.columns = [
      { width: 20 },
      { width: 15 },
      { width: 30 },
      { width: 15 },
      { width: 5 },
      { width: 20 },
      { width: 15 },
      { width: 30 },
      { width: 15 },
    ];

    // Save the file
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'balance-sheet.xlsx';
    link.click();
    window.URL.revokeObjectURL(url);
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
      .getBalanceSheet(this.balanceSheetForm?.value)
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
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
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
      (sum, item) => sum + Number(item.row[3]),
      0
    );
    // this.totalExpense = this.expense.reduce(
    //   (sum, item) => sum + Number(item.row[3]),
    //   0
    // );
    this.totalLiability = this.liabilities.reduce(
      (sum, item) => sum + Number(item.row[3]),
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
}
