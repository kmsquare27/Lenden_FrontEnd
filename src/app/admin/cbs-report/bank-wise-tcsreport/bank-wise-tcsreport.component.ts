import { Component } from '@angular/core';
import { Month, MONTHS } from '../rit-report/rit-report.modal';
import * as saveAs from 'file-saver';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ITcsReportFilter } from '../cbs-report-response.model';
import { CbsReportService } from '../cbs-report.service';

@Component({
  selector: 'app-bank-wise-tcsreport',
  templateUrl: './bank-wise-tcsreport.component.html',
  styleUrls: ['./bank-wise-tcsreport.component.scss'],
})
export class BankWiseTcsreportComponent {
  constructor(
    private cbsReportService: CbsReportService,
    private alertService: AlertService
  ) {}
  month: Month[] = MONTHS;
  selectedMonth: Month | null = null;
  selectedFormat: string = 'xlsx';
  banktcsReport: any[] = [];
  rows: number = 10;
  totalRecords: number = 0;
  isLoading: boolean = false;
  first: number = 0;
  bankReportTemp: any[] = [];

  filterCriteria: ITcsReportFilter = {
    month: null,
  };

  ngOnInit(): void {
    this.loadTcsReport();
  }

  onMonthChange(event: Month): void {
    this.selectedMonth = event;
    this.filterCriteria.month = event.name;
    this.loadTcsReport();
  }

  protected loadTcsReport() {
    this.isLoading = true;
    this.cbsReportService.getTcsReport(this.filterCriteria).subscribe({
      next: (res: any) => {
        const decoder = new TextDecoder('utf-8');
        const jsonString = decoder.decode(res);
        const data = JSON.parse(jsonString);
        this.banktcsReport = data.data || [];
        this.bankReportTemp = this.banktcsReport;
        this.totalRecords = this.banktcsReport.length;
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Error loading TCS report:', error);
      },
    });
  }

  exportBankReport() {
    // ?format=xlsx&month=January
    // this.cbsReportService
    //   .exportTcsReport({
    //     ...this.filterCriteria,
    //     format: this.selectedFormat,
    //   })
    //   .subscribe({
    //     next: (res: any) => {
    //       this.downloadFile(res);
    //       if (res.body.responseCode !== 'S100000') {
    //         this.alertService.showCommonAlertMessage(
    //           res.body.responseMessage,
    //           res.body.responseCode
    //         );
    //       }
    //     },
    //     error: (err: any) => {
    //       this.alertService.showCommonAlertMessage(
    //         err.error.responseMessage,
    //         err.error.responseCode
    //       );
    //     },
    //   });
  }

  onLazyLoad(event: any): void {
    if (!this.isLoading) {
      this.rows = event.rows;
      this.first = event.first;
    }
  }

  // paginateData(): void {
  //   const startIndex = this.first;
  //   const endIndex = startIndex + this.rows;
  //   this.tcsReportTemp = this.tcsReport.slice(startIndex, endIndex);
  //   this.totalRecords = this.tcsReport.length;
  // }

  downloadFile(res: any) {
    const fileName = 'TCS-Report';
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/vnd.ms.excel',
    });
    saveAs(file);
  }
}
