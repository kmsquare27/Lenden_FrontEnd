import { Component, OnInit } from '@angular/core';
import * as saveAs from 'file-saver';
import * as moment from 'moment';
import { AlertService } from 'src/app/shared/services/alert.service';
import { IRitReportFilter } from '../cbs-report-response.model';
import { CbsReportService } from '../cbs-report.service';
import { MONTHS, Month } from './rit-report.modal';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';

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
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  filterCriteria: IRitReportFilter = {
    month: null,
    pageNumber: 1,
    pageSize: 10,
    sortBy: 'id',
    sortOrder: 'asc',
  };

  ngOnInit() {
    const currentMonth = moment().format('MMMM'); // e.g., "January"
    this.selectedMonth = this.month.find(m => m.name === currentMonth) || null;
    if (this.selectedMonth) {
      this.filterCriteria.month = this.selectedMonth.name;
      this.loadRitReport();
    }
  }

  onMonthChange(event: Month): void {
    this.selectedMonth = event;
    this.filterCriteria.month = event.name;
    this.loadRitReport();
  }

  protected loadRitReport() {
    this.isLoading = true;
    this.cbsReportService.getRitReport(this.filterCriteria).subscribe({
      next: (res: any) => {
        const decoder = new TextDecoder('utf-8');
        const jsonString = decoder.decode(res);
        const data = JSON.parse(jsonString);

        this.ritReport = data.data || [];
        this.ritReportTemp = this.ritReport;
        this.totalRecords = this.ritReport.length;
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Error loading RIT report:', error);
      },
    });
  }

  exportRitReport() {
    // ?format=xlsx&month=January
    this.filterCriteria.pageSize = -1;
    this.cbsReportService
      .exportRitReport({
        ...this.filterCriteria,
        format: this.selectedFormat,
      })
      .subscribe({
        next: (res: any) => {
          this.downloadFile(res);
          this.filterCriteria.pageSize = 10;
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
