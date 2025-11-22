import { Component, OnInit } from '@angular/core';
import saveAs from 'file-saver';
import { AlertService } from 'src/app/shared/services/alert.service';
import { IEodReportFilter } from '../cbs-report-response.model';
import { CbsReportService } from '../cbs-report.service';
import {DatePipe} from "@angular/common";
import {FormGroup} from "@angular/forms";

@Component({
    selector: 'app-eod',
    templateUrl: './eod.component.html',
    styleUrls: ['./eod.component.scss'],
    standalone: false
})
export class EODComponent implements OnInit {
  selectedFormat: string = 'xlsx';
  eodReport: any[] = [];
  rows: number = 10;
  totalRecords: number = 0;
  isLoading: boolean = false;
  first: number = 0;
  showDateInputs = false;
  fromDate: Date | null = null;
  toDate: Date | null = null;
  maxFromDate = new Date();
  selecteddate: any;
  formattedDate: string = '';

  filterCriteria: IEodReportFilter = {
    year: null,
    month: null,
  };

  months = [
    { name: 'January', value: '1' },
    { name: 'February', value: '2' },
    { name: 'March', value: '3' },
    { name: 'April', value: '4' },
    { name: 'May', value: '5' },
    { name: 'June', value: '6' },
    { name: 'July', value: '7' },
    { name: 'August', value: '8' },
    { name: 'September', value: '9' },
    { name: 'October', value: '10' },
    { name: 'November', value: '11' },
    { name: 'December', value: '12' },
  ];

  years: any[];
  eodForm: FormGroup | any;

  constructor(
    private cbsReportService: CbsReportService,
    private alertService: AlertService,
    private datePipe: DatePipe
  ) {
    this.years = this.getYears();
  }

  ngOnInit(): void {
    const currentDate = new Date();
    this.filterCriteria.year = currentDate.getFullYear().toString();
    this.filterCriteria.month = (currentDate.getMonth() + 1).toString();
    this.loadData();
  }

  loadData(): void {
    this.isLoading = true;
    this.cbsReportService.getEodReport(this.filterCriteria).subscribe({
      next: (res) => {
        if (res.responseCode === 'S100000') {
          this.eodReport = res.data;
          this.totalRecords = res.data.length;
        } else {
          this.alertService.showCommonAlertMessage(
            res.responseMessage,
            res.responseCode
          );
        }
        this.isLoading = false;
      },
      error: (err) => {
        this.alertService.showCommonAlertMessage(
          err.error?.responseMessage,
          err.error?.responseCode
        );
        this.isLoading = false;
      },
    });
  }

  getYears(): any[] {
    const currentYear = new Date().getFullYear();
    return Array.from({ length: 10 }, (_, i) => ({
      year: currentYear - i,
      value: (currentYear - i).toString(),
    }));
  }

  applyFilter(): void {
    this.loadData();
  }

  exportBankReport(): void {
    this.cbsReportService
      .exportTcsbankReport({
        ...this.filterCriteria,
        format: this.selectedFormat,
      })
      .subscribe({
        next: (res: any) => {
          this.downloadFile(res);
          if (res.body?.responseCode !== 'S100000') {
            this.alertService.showCommonAlertMessage(
              res.body?.responseMessage,
              res.body?.responseCode
            );
          }
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error?.responseMessage,
            err.error?.responseCode
          );
        },
      });
  }

  onLazyLoad(event: any): void {
    if (!this.isLoading) {
      this.rows = event.rows;
      this.first = event.first;
    }
  }

  private downloadFile(res: any): void {
    const fileName = 'Bank-Wise TCS-Report';
    const blob = new Blob([res], { type: 'application/vnd.ms-excel' });
    saveAs(blob, `${fileName}.xlsx`);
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

  startEod() {
    this.cbsReportService.startSavingAndGLAccountEod().subscribe({
      next: (res) => {
        if (res.responseCode === 'S100000') {
          this.eodReport = res.data;
          this.totalRecords = res.data.length;
        } else {
          this.alertService.showCommonAlertMessage(
            res.responseMessage,
            res.responseCode
          );
        }
        this.isLoading = false;
      },
      error: (err) => {
        this.alertService.showCommonAlertMessage(
          err.error?.responseMessage,
          err.error?.responseCode
        );
        this.isLoading = false;
      },
    });
  }

  startMultipleEod() {
    this.eodForm?.patchValue({
      endDate: this.formattedDate
    });
    this.cbsReportService.startMultipleSavingAndGLAccountEod(this.eodForm?.value).subscribe({
      next: (res) => {
        if (res.responseCode === 'S100000') {
          this.eodReport = res.data;
          this.totalRecords = res.data.length;
        } else {
          this.alertService.showCommonAlertMessage(
            res.responseMessage,
            res.responseCode
          );
        }
        this.isLoading = false;
      },
      error: (err) => {
        this.alertService.showCommonAlertMessage(
          err.error?.responseMessage,
          err.error?.responseCode
        );
        this.isLoading = false;
      },
    });
  }
}
