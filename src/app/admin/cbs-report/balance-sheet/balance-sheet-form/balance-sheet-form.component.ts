import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  FormControl,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import * as saveAs from 'file-saver';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { CbsReportService } from '../../cbs-report.service';
import { DatePipe } from '@angular/common';
import { LazyLoadEvent } from 'primeng/api';
import { ALL_ITEMS, ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { ResponseCodeEnum } from '../../../../shared/Entity/response.enum';
import { IBalanceSheet } from '../../cbs-report-response.model';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-general-ledger-form',
  templateUrl: './balance-sheet-form.component.html',
  styleUrls: ['./balance-sheet-form.component.scss'],
})
export class BalanceSheetFormComponent implements OnInit {
  queryModel: IBalanceSheet = new IBalanceSheet(0, 10);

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
  listLength = 0;

  dataList: any = {};
  maxFromDate = new Date();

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
  }

  downloadXlsx() {
    const data = document.getElementById('balanceSheetTable')!;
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
      XLSX.utils.book_append_sheet(wb, ws, 'BalanceSheetData');
      XLSX.writeFile(wb, 'balance-sheet.xlsx');
    } else {
      console.error('Table element not found.');
    }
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
    this.makeDataListEmpty();

    const assetColumns = this.data.data.asset.columnHeaders;
    let balanceTypeColumn;

    // Reorder columns to place 'balancetype' first
    for (let i = 0; i < assetColumns.length; i++) {
      if (assetColumns[i].columnName !== 'balancetype') {
        this.dataList.data.columnHeaders.push(assetColumns[i]);
      } else {
        balanceTypeColumn = assetColumns[i];
      }
    }
    if (balanceTypeColumn) {
      this.dataList.data.columnHeaders.unshift(balanceTypeColumn);
    }

    this.processSection('asset', 'Assets');
    this.processSection('liability', 'Liability');
    this.processSection('equity', 'Equity');

    this.listLength =
      this.data.data.asset.data.length +
      this.data.data.liability.data.length +
      this.data.data.equity.data.length;

    if (this.listLength) {
      this.dataList.data.data.push({
        row: [
          "Liability & Owner's equity",
          null,
          null,
          this.totalLiability + this.totalAsset + this.totalEquity,
        ],
      });
    }
  }

  processSection(sectionKey: string, balanceType: string) {
    const sectionData = this.data.data[sectionKey].data;
    if (sectionData.length === 0) return;

    let isFirstRow = true;
    for (const rowData of sectionData) {
      const row = rowData.row;
      // Reorder row: [balancetype, glcode, name, balance]
      const newRow = [row[2], row[0], row[1], row[3]];
      if (isFirstRow) {
        this.dataList.data.data.push({ row: newRow });
        isFirstRow = false;
      } else {
        this.dataList.data.data.push({ row: [null, row[0], row[1], row[3]] });
      }
      // Update the respective total
      switch (balanceType) {
        case 'Assets':
          this.totalAsset += Number(row[3]);
          break;
        case 'Liability':
          this.totalLiability += Number(row[3]);
          break;
        case 'Equity':
          this.totalEquity += Number(row[3]);
          break;
      }
    }

    switch (balanceType) {
      case 'Assets':
        this.dataList.data.data.push({
          row: ['Asset Total', null, null, this.totalAsset],
        });
        break;
      case 'Liability':
        this.dataList.data.data.push({
          row: ['Liability Total', null, null, this.totalLiability],
        });
        break;
      case 'Equity':
        this.dataList.data.data.push({
          row: ['Equity Total', null, null, this.totalEquity],
        });
        break;
    }
  }
}
