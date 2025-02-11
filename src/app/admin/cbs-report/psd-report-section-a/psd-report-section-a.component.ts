import { Component } from '@angular/core';
import * as saveAs from 'file-saver';
import { AlertService } from 'src/app/shared/services/alert.service';
import { IRitReportFilter } from '../cbs-report-response.model';
import { CbsReportService } from '../cbs-report.service';
import { MONTHS, Month } from '../rit-report/rit-report.modal';

@Component({
  selector: 'app-psd-report-section-a',
  templateUrl: './psd-report-section-a.component.html',
  styleUrls: ['./psd-report-section-a.component.scss'],
})
export class PsdReportSectionAComponent {
  constructor(
    private cbsReportService: CbsReportService,
    private alertService: AlertService
  ) {}

  month: Month[] = MONTHS;
  selectedMonth: Month | null = null;
  selectedFormat: string = 'xlsx';
  psdReport: any[] = [];
  psdReportTemp: any[] = [];
  rows: number = 10;
  totalRecords: number = 0;
  isLoading: boolean = false;
  first: number = 0;

  filterCriteria: IRitReportFilter = {
    month: null,
    pageNumber: 1,
    pageSize: 10,
    sortBy: 'id',
    sortOrder: 'asc',
  };

  ngOnInit(): void {
    this.loadPsdSectionAData();
  }

  onMonthChange(event: Month): void {
    this.selectedMonth = event;
    this.filterCriteria.month = event.name;
    this.loadPsdSectionAData();
  }

  loadPsdSectionAData(): void {
    this.isLoading = true;
    this.cbsReportService.getPSDsectionA(this.filterCriteria).subscribe({
      next: (res: any) => {
        const decoder = new TextDecoder('utf-8');
        const jsonString = decoder.decode(res);
        const data = JSON.parse(jsonString);

        this.psdReport = data.data || [];
        this.psdReportTemp = this.psdReport;
        this.totalRecords = this.psdReport.length;
        this.isLoading = false;

        if (data.body?.responseCode !== 'S100000') {
          this.alertService.showCommonAlertMessage(
            data.body?.responseMessage || 'Unexpected response',
            data.body?.responseCode || 'Error'
          );
        }
      },
      error: (err: any) => {
        this.isLoading = false;
        this.alertService.showCommonAlertMessage(
          err.error?.responseMessage || 'Failed to fetch data',
          err.error?.responseCode || 'Error'
        );
      },
    });
  }

  exportPsdReport() {
    this.filterCriteria.pageSize = -1;
    this.cbsReportService
      .exportPSDsectionA({
        ...this.filterCriteria,
        format: this.selectedFormat,
      })
      .subscribe({
        next: (res: any) => {
          this.downloadFile(res);
          this.filterCriteria.pageSize = 10;
          if (res.body?.responseCode !== 'S100000') {
            this.alertService.showCommonAlertMessage(
              res.body?.responseMessage || 'Export failed',
              res.body?.responseCode || 'Error'
            );
          }
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error?.responseMessage || 'Export failed',
            err.error?.responseCode || 'Error'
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
    this.psdReportTemp = this.psdReport.slice(startIndex, endIndex);
    this.totalRecords = this.psdReport.length;
  }

  downloadFile(res: any) {
    const fileName = 'PSD-Section-A-Report';
    const blob = new Blob([res], { type: 'application/vnd.ms-excel' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/vnd.ms-excel',
    });
    saveAs(file);
  }
}
