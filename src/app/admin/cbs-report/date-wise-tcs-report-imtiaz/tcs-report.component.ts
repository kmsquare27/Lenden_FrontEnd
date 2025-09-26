import { Component, OnInit } from '@angular/core';
import { Month, MONTHS } from '../rit-report/rit-report.modal';
import saveAs from 'file-saver';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ITcsReportFilterDate } from '../cbs-report-response.model';
import { CbsReportService } from '../cbs-report.service';
import {DatePipe} from "@angular/common";
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';

@Component({
    selector: 'app-tcs-report',
    templateUrl: './tcs-report.component.html',
    styleUrls: ['./tcs-report.component.scss'],
    standalone: false
})
export class TcsReportComponent implements OnInit {
  constructor(
    private cbsReportService: CbsReportService,
    private alertService: AlertService,
    private datePipe: DatePipe
  ) {}
  month: Month[] = MONTHS;
  // selectedMonth: Month | null = null;
  selectedFormat: string = 'xlsx';
  tcsReport: any[] = [];
  rows: number = 10;
  totalRecords: number = 0;
  isLoading: boolean = false;
  first: number = 0;
  tcsReportTemp: any[] = [];
  showDateInputs = false;
  fromDate: Date | null = null;
  toDate: Date | null = null;
  maxFromDate = new Date();
  selecteddate: any;
  formattedDate: string = '';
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
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  filterCriteria: ITcsReportFilterDate = {
    year: new Date().getFullYear(),
    month: '01',
  };

  years = this.getYears();
  selectedMonth: any = this.months[0];

  selectedYear: any = this.years[0];

  ngOnInit() {
    // Set current month and year
    const currentDate = new Date();
    const currentMonth = (currentDate.getMonth() + 1).toString();
    const currentYear = currentDate.getFullYear();

    this.selectedMonth = this.months.find(month => month.value === currentMonth);
    this.selectedYear = this.years.find(year => year.value === currentYear);

    // Update filter criteria and load data
    this.updateFilterCriteria();
    this.loadTcsReport();
  }

  onMonthChange(value: any) {
    this.selectedMonth = this.months.find((month) => month.value === value);
    this.updateFilterCriteria();
  }

  onYearChange(value: any) {
    this.selectedYear = this.years.find((year) => year.value === value);
    this.updateFilterCriteria();
  }

  updateFilterCriteria() {
    if (this.selectedMonth && this.selectedYear) {
      this.filterCriteria.year = this.selectedYear.value;
      this.filterCriteria.month = this.selectedMonth.value;
      console.log('Updated filter criteria:', this.filterCriteria);
    }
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

  protected loadTcsReport() {
    this.isLoading = true;
    this.cbsReportService.getTcsReport(this.filterCriteria).subscribe({
      next: (res: any) => {
        const decoder = new TextDecoder('utf-8');
        const jsonString = decoder.decode(res);
        const data = JSON.parse(jsonString);
        this.tcsReport = data.data || [];
        this.tcsReportTemp = this.tcsReport;
        this.totalRecords = this.tcsReport.length;
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Error loading TCS report:', error);
      },
    });
  }
  getYears() {
    const currentYear = new Date().getFullYear();
    return Array.from({ length: 10 }, (_, i) => ({
      year: currentYear - i,
      value: currentYear - i,
    }));
  }
  applyFilter() {
    this.updateFilterCriteria();
    this.loadTcsReport();
  }

  exportTcsReport() {
    // ?format=xlsx&month=January

    this.cbsReportService
      .exportTcsReport({
        ...this.filterCriteria,
        format: this.selectedFormat,
      })
      .subscribe({
        next: (res: any) => {
          this.downloadFile(res);
          if (res.body.responseCode !== 'S100000') {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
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

  onLazyLoad(event: any): void {
    if (!this.isLoading) {
      this.rows = event.rows;
      this.first = event.first;
      this.paginateData();
    }
  }

  paginateData(): void {
    const startIndex = this.first;
    const endIndex = startIndex + this.rows;
    this.tcsReportTemp = this.tcsReport.slice(startIndex, endIndex);
    this.totalRecords = this.tcsReport.length;
  }

  downloadFile(res: any) {
    const fileName = 'Date-Wise TCS-Report';
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/vnd.ms.excel',
    });
    saveAs(file);
  }
}
