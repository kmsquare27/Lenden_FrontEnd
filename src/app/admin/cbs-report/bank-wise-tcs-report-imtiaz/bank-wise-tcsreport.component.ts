import { Component, OnInit } from '@angular/core';
import { Month, MONTHS } from '../rit-report/rit-report.modal';
import saveAs from 'file-saver';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ITcsReportFilter } from '../cbs-report-response.model';
import { CbsReportService } from '../cbs-report.service';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';

@Component({
    selector: 'app-bank-wise-tcsreport',
    templateUrl: './bank-wise-tcsreport.component.html',
    styleUrls: ['./bank-wise-tcsreport.component.scss'],
    standalone: false
})
export class BankWiseTcsreportComponent implements OnInit {
  constructor(
    private cbsReportService: CbsReportService,
    private alertService: AlertService
  ) {}

  selectedFormat: string = 'xlsx';
  banktcsReport: any[] = [];
  rows: number = 10;
  totalRecords: number = 0;
  isLoading: boolean = false;
  first: number = 0;
  bankReportTemp: any[] = [];
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  filterCriteria: ITcsReportFilter = {
    month: null,
  };
  months = [
    { name: 'January', value: '01' },
    { name: 'February', value: '02' },
    { name: 'March', value: '03' },
    { name: 'April', value: '04' },
    { name: 'May', value: '05' },
    { name: 'June', value: '06' },
    { name: 'July', value: '07' },
    { name: 'August', value: '08' },
    { name: 'September', value: '09' },
    { name: 'October', value: '10' },
    { name: 'November', value: '11' },
    { name: 'December', value: '12' },
  ];

  years = this.getYears();
  selectedMonth: any = this.months[0];
  selectedYear: any = this.years[0];

  ngOnInit(): void {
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
      const formattedDate = `${this.selectedYear.value}-${this.selectedMonth.value}`;

      if (this.filterCriteria.month !== formattedDate) {
        this.filterCriteria.month = formattedDate;
        console.log('Updated filter criteria:', this.filterCriteria);
      }
    }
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

  protected loadTcsReport() {
    this.isLoading = true;
    this.cbsReportService.getTcsbankReport(this.filterCriteria).subscribe({
      next: (res: any) => {
        const decoder = new TextDecoder('utf-8');
        const jsonString = decoder.decode(res);
        const data = JSON.parse(jsonString);
        this.banktcsReport = data.data || [];
        console.log(this.banktcsReport);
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
    this.cbsReportService
      .exportTcsbankReport({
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
    }
  }

  // paginateData(): void {
  //   const startIndex = this.first;
  //   const endIndex = startIndex + this.rows;
  //   this.tcsReportTemp = this.tcsReport.slice(startIndex, endIndex);
  //   this.totalRecords = this.tcsReport.length;
  // }

  downloadFile(res: any) {
    const fileName = 'Bank-Wise TCS-Report';
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/vnd.ms.excel',
    });
    saveAs(file);
  }
}
