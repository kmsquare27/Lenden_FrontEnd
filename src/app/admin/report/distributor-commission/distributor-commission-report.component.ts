import { Component, OnInit, ViewChild } from '@angular/core';
import { OverlayPanel } from 'primeng/overlaypanel';
import {
  DynamicParameter,
  FilterValues,
  DynamicReportResponse,
} from '../../../components/dynamic-filter/dynamic-filter.interface';
import { GenerateReportService } from '../../../shared/services/generate-report.service';

@Component({
  selector: 'app-distributor-commission-report',
  templateUrl: './distributor-commission-report.component.html',
  styleUrls: ['./distributor-commission-report.component.scss'],
})
export class DistributorCommissionReportComponent implements OnInit {
  @ViewChild('filterPanel') filterPanel!: OverlayPanel;

  // Report configuration
  reportCode: string = 'R-DISTRIBUTOR-COMMISSION-REPORT';
  reportTitle: string = 'Distributor Commission Report';

  // Filter configuration
  filterParameters: DynamicParameter[] = [];
  currentFilters: FilterValues = {};
  loading: boolean = false;
  downloadLoading: boolean = false;

  constructor(private generateReportService: GenerateReportService) {}

  ngOnInit(): void {
    this.loadReportDefinition();
  }

  /**
   * Load dynamic report definition to get filter parameters
   */
  loadReportDefinition(): void {
    this.loading = true;
    this.generateReportService
      .getDynamicReportDefinition(this.reportCode)
      .subscribe({
        next: (response: DynamicReportResponse) => {
          if (response.responseCode === 'S100000' && response.data.length > 0) {
            const reportDef = response.data[0];
            this.filterParameters = reportDef.dynamicParameterDtoList;
            this.reportTitle = reportDef.reportName || this.reportTitle;
          } else {
            console.error('No report definition found for:', this.reportCode);
          }
          this.loading = false;
        },
        error: (err) => {
          console.error('Error loading report definition:', err);
          this.loading = false;
        },
      });
  }


  /**
   * Handle filter applied event
   */
  onFilterApplied(filters: FilterValues): void {
    console.log('Filters applied:', filters);
    this.currentFilters = filters;
  }

  /**
   * Handle filter reset event
   */
  onFilterReset(): void {
    console.log('Filters reset');
    this.currentFilters = {};
  }

  /**
   * Request download - calls the POST API to generate report
   */
  onDownloadRequest(): void {
    this.downloadLoading = true;

    const payload = {
      reportCode: this.reportCode,
      ...this.currentFilters,
    };

    this.generateReportService.generateDynamicReport(payload).subscribe({
      next: (response: any) => {
        if (response.responseCode === 'S100000') {
          alert('Report download request submitted successfully. You will be notified when the report is ready.');
        } else {
          alert('Failed to request download: ' + response.responseMessage);
        }
        this.downloadLoading = false;
      },
      error: (err) => {
        console.error('Error requesting download:', err);
        alert('Error requesting download. Please try again.');
        this.downloadLoading = false;
      },
    });
  }

  /**
   * Toggle filter panel
   */
  toggleFilterPanel(event: Event): void {
    if (this.filterPanel) {
      this.filterPanel.toggle(event);
    }
  }
}
