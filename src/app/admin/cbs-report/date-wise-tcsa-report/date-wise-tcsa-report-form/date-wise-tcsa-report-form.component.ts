import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators, FormControl} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import * as saveAs from 'file-saver';
import {AlertService} from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import {CbsReportService} from "../../cbs-report.service";
import {DatePipe} from "@angular/common";
import { LazyLoadEvent } from 'primeng/api';
import { ALL_ITEMS, ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { ResponseCodeEnum } from "../../../../shared/Entity/response.enum";
import { IBalanceSheet } from '../../cbs-report-response.model';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-general-ledger-form',
  templateUrl: './date-wise-tcsa-report-form.component.html',
  styleUrls: ['./date-wise-tcsa-report-form.component.scss']
})
export class DateWiseTcsaReportFormComponent implements OnInit {

  queryModel: IBalanceSheet = new IBalanceSheet(0,10);

  dateWiseTcsaReportForm: FormGroup | any;
  data: any;
  rows:any[]=[];
  endDate: IBalanceSheet | any;
  isResponse:boolean=false;

  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  maxDate: any;
  minDate: any;

  formattedStartDate: string = '';

  formattedEndDate: string = '';

  formattedDate: string = '';
  selectedStartdate: any;
  selectedEndDate: any;
  isLoading = false;

  predicate = 'id';
  ascending = true;

  isExportable: boolean = false;

  totalAsset: number = 0;
  totalLiability: number = 0;
  totalEquity: number = 0;
  listLength = 0;

  dataList: any =  {
    data:  {
      columnHeaders:  [],
      data: [],
    }
  };


  constructor(
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private commonService: CommonService,
    private cbsReportService: CbsReportService,
    private datePipe: DatePipe,
  ) { }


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

      const rangeEnd = ws['!ref'] ? ws['!ref'].split(':')[1].charCodeAt(0) - 65 + 1 : 0;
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
      console.error("Table element not found.");
    }
  }


  initiateForm() {
    this.dateWiseTcsaReportForm = new FormGroup({
      endDate: new FormControl('', [Validators.required])
    });
  }

  onDateSelect($event: any, type: string) {
    const selectedDateTime = new Date($event);
    this.selectedStartdate = this.dateWiseTcsaReportForm?.value.startDate;
    this.selectedEndDate = this.dateWiseTcsaReportForm?.value.endDate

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


  searchBalanceSheet() {
    this.dateWiseTcsaReportForm?.patchValue({
      startDate: this.formattedStartDate,
      endDate: this.formattedEndDate,
    });

    this.cbsReportService.getBalanceSheet(this.dateWiseTcsaReportForm?.value).subscribe({
      next: (res: any) => {
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.isResponse = true;
          this.data = res;
          this.listLength = res.data.data.length;
          this.getDataList();
          this.dateWiseTcsaReportForm?.patchValue({
            startDate: this.formattedStartDate,
            endDate: this.formattedEndDate,
          });
        }
        this.alertService.showCommonAlertMessage(res.responseMessage, res.responseCode);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
      }
    });
  }

  makeDataListEmpty() {
    this.dataList =  {
      data:  {
        columnHeaders:  [],
        data: [],
      }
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

    for(let i = 0; i < column.length; i++) {
      if(column[i].columnName != 'balancetype') {
        this.dataList.data.columnHeaders.push(column[i]);
      }
      else {
        balanceTypeColumn = column[i];
      }
    }

    this.dataList.data.columnHeaders.unshift(balanceTypeColumn);

    let flag = true, isAssets = false;

    for(let i = 0; i < value.length; i++) {
      if(value[i].row[2] == 'Assets') {
        if(flag) {
          this.dataList.data.data.push({
            row: [value[i].row[2], value[i].row[0], value[i].row[1], value[i].row[3]]
          });
          flag = false;
        }
        else {
          this.dataList.data.data.push({
            row: [null, value[i].row[0], value[i].row[1], value[i].row[3]]
          });
        }
        this.totalAsset += Number(value[i].row[3]);
        isAssets = true;
      }
    }
    if(isAssets) {
      this.dataList.data.data.push({
        row: ['Asset Total', null, null, this.totalAsset]
      })
    }

    let temp = true, isLiability = false;

    for(let i = 0; i < value.length; i++) {
      if(value[i].row[2] == 'Liability') {
        if(temp) {
          this.dataList.data.data.push({
            row: [value[i].row[2], value[i].row[0], value[i].row[1], value[i].row[3]]
          });
          temp = false;
        }
        else {
          this.dataList.data.data.push({
            row: [null, value[i].row[0], value[i].row[1], value[i].row[3]]
          });
        }
        this.totalLiability += Number(value[i].row[3]);
        isLiability = true;
      }
    }
    if(isLiability) {
      this.dataList.data.data.push({
        row: ['Liability Total', null, null, this.totalLiability]
      })
    }

    let eqityFalg = true, isEquity = false;

    for(let i = 0; i < value.length; i++) {
      if(value[i].row[2] == 'Equity') {
        if(eqityFalg) {
          this.dataList.data.data.push({
            row: [value[i].row[2], value[i].row[0], value[i].row[1], value[i].row[3]]
          });
          eqityFalg = false;
        }
        else {
          this.dataList.data.data.push({
            row: [null, value[i].row[0], value[i].row[1], value[i].row[3]]
          });
        }
        this.totalEquity += Number(value[i].row[3]);
        isEquity = true;
      }
    }
    if(isEquity) {
      this.dataList.data.data.push({
        row: ['Equity Total', null, null, this.totalEquity]
      })
    }

    if(this.listLength) {
      this.dataList.data.data.push({
        row: ["Liability & Owner's equity", null, null, this.totalLiability + this.totalAsset + this.totalEquity]
      })
    }
  }

}
