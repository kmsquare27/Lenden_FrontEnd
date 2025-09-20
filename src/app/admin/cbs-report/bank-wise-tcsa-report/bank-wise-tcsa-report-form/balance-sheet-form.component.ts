import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CalendarModule } from 'primeng/calendar';
import { TableModule } from 'primeng/table';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { Workbook } from 'exceljs';
import { ResponseCodeEnum } from '../../../../shared/Entity/response.enum';
import { IBalanceSheet } from '../../cbs-report-response.model';
import { CbsReportService } from '../../cbs-report.service';
import { SharedModule } from 'src/app/shared/shared.module';

@Component({
  selector: 'app-general-ledger-form',
  templateUrl: './balance-sheet-form.component.html',
  styleUrls: ['./balance-sheet-form.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TableModule,
    CalendarModule,
    SharedModule,
  ],
})
export class BalanceSheetFormComponent implements OnInit {
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  queryModel: IBalanceSheet = new IBalanceSheet(0, 10);

  maxFromDate: any = new Date();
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

  dataList: any = {
    data: {
      columnHeaders: [],
      data: [],
    },
  };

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

  async downloadXlsx() {
    const table = document.getElementById('balanceSheetTable') as HTMLTableElement;
    if (table) {
      const workbook = new Workbook();
      const worksheet = workbook.addWorksheet('BalanceSheetData');

      // Extract table data
      const rows = table.querySelectorAll('tr');
      const tableData: any[][] = [];
      
      rows.forEach((row) => {
        const cells = row.querySelectorAll('td, th');
        const rowData: any[] = [];
        cells.forEach((cell) => {
          let value = cell.textContent?.trim() || '';
          // Try to convert to number if it looks like a number
          const numValue = parseFloat(value.replace(/,/g, ''));
          if (!isNaN(numValue) && value.match(/^\d+([,\.]?\d+)*$/)) {
            rowData.push(numValue);
          } else {
            rowData.push(value);
          }
        });
        tableData.push(rowData);
      });

      // Add data to worksheet
      tableData.forEach((row, index) => {
        const excelRow = worksheet.addRow(row);
        
        // Format number columns (4th column as mentioned in original code)
        if (index > 0) { // Skip header row
          const cell = excelRow.getCell(4);
          if (cell.value && typeof cell.value === 'number') {
            cell.numFmt = '0.00';
          }
        }
      });

      // Auto-fit column widths
      worksheet.columns.forEach((column, index) => {
        const lengths = tableData.map(row => {
          const cellValue = row[index];
          return cellValue ? cellValue.toString().length : 0;
        });
        const maxLength = Math.max(...lengths, 12);
        column.width = maxLength;
      });

      // Save the file
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'balance-sheet.xlsx';
      link.click();
      window.URL.revokeObjectURL(url);
    } else {
      console.error('Table element not found.');
    }
  }

  initiateForm() {
    this.balanceSheetForm = new FormGroup({
      endDate: new FormControl('', [Validators.required]),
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
            this.listLength = res.data.data.length;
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
    const value = this.data.data.data;
    const column = this.data.data.columnHeaders;
    let balanceTypeColumn;

    for (let i = 0; i < column.length; i++) {
      if (column[i].columnName != 'balancetype') {
        this.dataList.data.columnHeaders.push(column[i]);
      } else {
        balanceTypeColumn = column[i];
      }
    }

    this.dataList.data.columnHeaders.unshift(balanceTypeColumn);

    let flag = true,
      isAssets = false;

    for (let i = 0; i < value.length; i++) {
      if (value[i].row[2] == 'Assets') {
        if (flag) {
          this.dataList.data.data.push({
            row: [
              value[i].row[2],
              value[i].row[0],
              value[i].row[1],
              value[i].row[3],
            ],
          });
          flag = false;
        } else {
          this.dataList.data.data.push({
            row: [null, value[i].row[0], value[i].row[1], value[i].row[3]],
          });
        }
        this.totalAsset += Number(value[i].row[3]);
        isAssets = true;
      }
    }
    if (isAssets) {
      this.dataList.data.data.push({
        row: ['Asset Total', null, null, this.totalAsset],
      });
    }

    let temp = true,
      isLiability = false;

    for (let i = 0; i < value.length; i++) {
      if (value[i].row[2] == 'Liability') {
        if (temp) {
          this.dataList.data.data.push({
            row: [
              value[i].row[2],
              value[i].row[0],
              value[i].row[1],
              value[i].row[3],
            ],
          });
          temp = false;
        } else {
          this.dataList.data.data.push({
            row: [null, value[i].row[0], value[i].row[1], value[i].row[3]],
          });
        }
        this.totalLiability += Number(value[i].row[3]);
        isLiability = true;
      }
    }
    if (isLiability) {
      this.dataList.data.data.push({
        row: ['Liability Total', null, null, this.totalLiability],
      });
    }

    let eqityFalg = true,
      isEquity = false;

    for (let i = 0; i < value.length; i++) {
      if (value[i].row[2] == 'Equity') {
        if (eqityFalg) {
          this.dataList.data.data.push({
            row: [
              value[i].row[2],
              value[i].row[0],
              value[i].row[1],
              value[i].row[3],
            ],
          });
          eqityFalg = false;
        } else {
          this.dataList.data.data.push({
            row: [null, value[i].row[0], value[i].row[1], value[i].row[3]],
          });
        }
        this.totalEquity += Number(value[i].row[3]);
        isEquity = true;
      }
    }
    if (isEquity) {
      this.dataList.data.data.push({
        row: ['Equity Total', null, null, this.totalEquity],
      });
    }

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
}
