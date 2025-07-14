import { Component, OnInit } from '@angular/core';
import * as saveAs from 'file-saver';
import * as moment from 'moment';
import { AlertService } from 'src/app/shared/services/alert.service';
import { IRitReportFilter } from '../cbs-report-response.model';
import { CbsReportService } from '../cbs-report.service';
import { MONTHS, Month } from './rit-report.modal';
import { formatNumberWithFourDecimalsWithoutPadding } from 'src/app/shared/common/common.constant';


@Component({
  selector: 'app-rit-report',
  templateUrl: './rit-report.component.html',
  styleUrls: ['./rit-report.component.scss'],
})
export class RitReportComponent implements OnInit {
  constructor(
    private cbsReportService: CbsReportService,
    private alertService: AlertService
  ) {}
  month: Month[] = MONTHS;
  selectedMonth: Month | null = null;
  selectedFormat: string = 'xlsx';
  ritReport: any[] = [];
  rows: number = 10;
  totalRecords: number = 0;
  isLoading: boolean = false;
  first: number = 0;
  ritReportTemp: any[] = [];
  public formatNumberWithFourDecimals =
    formatNumberWithFourDecimalsWithoutPadding;
  filterCriteria: IRitReportFilter & { year?: number } = {
    month: null,
    year: undefined,
    pageNumber: 1,
    pageSize: 10,
    sortBy: 'id',
    sortOrder: 'asc',
  };
  selectedYear: number = new Date().getFullYear();
  yearOptions: { label: string; value: number }[] = [];

  ngOnInit() {
    const currentMonth = moment().format('MMMM');
    this.selectedMonth =
      this.month.find((m) => m.name === currentMonth) || null;
    this.selectedYear = new Date().getFullYear();
    this.yearOptions = this.getYearOptions();
    if (this.selectedMonth && this.selectedYear) {
      this.filterCriteria.month = this.selectedMonth.name;
      this.filterCriteria.year = this.selectedYear;
      this.loadRitReport();
    }
  }

  getYearOptions(): { label: string; value: number }[] {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let i = currentYear; i >= currentYear - 10; i--) {
      years.push({ label: i.toString(), value: i });
    }
    return years;
  }

  onMonthChange(event: Month): void {
    this.selectedMonth = event;
    this.filterCriteria.month = event.name;
    this.filterCriteria.year = this.selectedYear;
    this.loadRitReport();
  }

  onYearChange(year: number): void {
    this.selectedYear = year;
    this.filterCriteria.year = year;
    if (this.selectedMonth) {
      this.filterCriteria.month = this.selectedMonth.name;
      this.loadRitReport();
    }
  }

  protected loadRitReport() {
    this.isLoading = true;
    const customQueryString = this.buildCustomQueryString();
    this.cbsReportService
      .getRitReportWithCustomQuery(customQueryString)
      .subscribe({
        next: (res: any) => {
          const decoder = new TextDecoder('utf-8');
          const jsonString = decoder.decode(res);
          const data = JSON.parse(jsonString);

          this.ritReport = data.data || [];
          this.ritReportTemp = this.ritReport;
          this.totalRecords = this.ritReport.length;
          this.isLoading = false;
        },
        error: (error: any) => {
          this.isLoading = false;
          // console.error('Error loading RIT report:', error);
        },
      });
  }

  private buildCustomQueryString(): string {
    const params = [];
    if (this.filterCriteria.month) {
      params.push(`month=${encodeURIComponent(this.filterCriteria.month)}`);
    }
    if (this.filterCriteria.year) {
      params.push(`year=${encodeURIComponent(this.filterCriteria.year)}`);
    }
    params.push(`format=${encodeURIComponent(this.selectedFormat)}`);
    if (this.filterCriteria.pageNumber) {
      params.push(
        `pageNumber=${encodeURIComponent(this.filterCriteria.pageNumber)}`
      );
    }
    if (this.filterCriteria.pageSize) {
      params.push(
        `pageSize=${encodeURIComponent(this.filterCriteria.pageSize)}`
      );
    }
    if (this.filterCriteria.sortBy) {
      params.push(`sortBy=${encodeURIComponent(this.filterCriteria.sortBy)}`);
    }
    if (this.filterCriteria.sortOrder) {
      params.push(
        `sortOrder=${encodeURIComponent(this.filterCriteria.sortOrder)}`
      );
    }

    return params.join('&');
  }

  exportRitReport() {
    this.filterCriteria.pageSize = -1;
    this.filterCriteria.year = this.selectedYear;
    const customQueryString = this.buildCustomQueryString();
    this.cbsReportService
      .exportRitReportWithCustomQuery(customQueryString)
      .subscribe({
        next: (res: any) => {
          this.downloadFile(res);
          this.filterCriteria.pageSize = 10;
          if (res.body && res.body.responseCode !== 'S100000') {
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
    this.ritReportTemp = this.ritReport.slice(startIndex, endIndex);
    this.totalRecords = this.ritReport.length;
  }

  downloadFile(res: any) {
    const fileName = 'RIT-Report';
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/vnd.ms.excel',
    });
    saveAs(file);
  }
}
