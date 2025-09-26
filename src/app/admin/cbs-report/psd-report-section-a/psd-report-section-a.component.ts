import { Component } from '@angular/core';
import saveAs from 'file-saver';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CbsReportService } from '../cbs-report.service';
import { MONTHS, Month } from '../rit-report/rit-report.modal';

@Component({
    selector: 'app-psd-report-section-a',
    templateUrl: './psd-report-section-a.component.html',
    styleUrls: ['./psd-report-section-a.component.scss'],
    standalone: false
})
export class PsdReportSectionAComponent {
  constructor(
    private cbsReportService: CbsReportService,
    private alertService: AlertService
  ) {}

  month: Month[] = MONTHS;
  selectedMonth: Month | null = null;
  selectedFormat: string = 'xlsx';
  isLoading = false;
  psdReport: any[] = [];
  distributorAgentInfo: { noOfDistributors: number; noOfAgents: number } = {
    noOfDistributors: 0,
    noOfAgents: 0,
  };
  customerDetails: any = {};
  merchantAccountStats: any = {};
  combinedAccountStats: any = {};

  filterCriteria: { month: string | null } = {
    month: null,
  };

  ngOnInit(): void {}

  onMonthChange(event: Month): void {
    this.selectedMonth = event;
    this.filterCriteria.month = event.name;
    this.loadPsdSectionAData();
  }

  loadPsdSectionAData(): void {
    this.isLoading = true;
    this.cbsReportService.getPSDsectionA(this.filterCriteria).subscribe({
      next: (data: any) => {
        console.log('Raw Response:', data); // Log the response directly

        if (data.responseCode === 'S100000') {
          const reportData = data.data || {};
          console.log('Report Data:', reportData); // Ensure structure is correct

          this.psdReport = [
            {
              distributorAgentInfo: {
                noOfDistributors: reportData.noOfDistributors || 0,
                noOfAgents: reportData.noOfAgents || 0,
              },
              customerDetails: reportData.customerDetails || {},
              merchantAccountStats: reportData.merchantAccountStats || {},
              combinedAccountStats: reportData.combinedAccountStats || {},
            },
          ];

          console.log('PSD Report:', this.psdReport);

          console.log('Merchant Stats:', this.merchantAccountStats);
          console.log('Combined Stats:', this.combinedAccountStats);
        } else {
          this.alertService.showCommonAlertMessage(
            data.responseMessage || 'Unexpected response',
            data.responseCode || 'Error'
          );
        }
        this.isLoading = false;
      },
      error: (err: any) => {
        this.isLoading = false;
        console.error('API Request Failed:', err); // Log full error
        this.alertService.showCommonAlertMessage(
          err.error?.responseMessage || 'Failed to fetch data',
          err.error?.responseCode || 'Error'
        );
      },
    });
  }

  exportPsdReport() {
    this.cbsReportService
      .exportPSDsectionA({
        ...this.filterCriteria,
        format: this.selectedFormat,
      })
      .subscribe({
        next: (res: any) => {
          this.downloadFile(res);

          if (!res.body || !res.body.responseMessage) {
            this.alertService.showCommonAlertMessage(
              'Export completed',
              'Warning'
            );
          }
        },
        error: (err: any) => {
          const errorMessage =
            err.error?.responseMessage ||
            'Export failed due to an unknown error.';
          this.alertService.showCommonAlertMessage(errorMessage, 'Error');
        },
      });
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
