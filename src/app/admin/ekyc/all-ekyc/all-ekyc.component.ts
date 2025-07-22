import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ConfirmationService, LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { KycFilter, IEkycStatResponse } from '../ekyc.model';
import { EkycService } from '../ekyc.service';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { finalize } from 'rxjs/operators';

interface EkycDetails {
  data: Array<{
    label: string;
    ocrValue: string;
    ecValue: string;
    matchingScore: number;
    referenceScore: number;
    status: boolean;
  }>;
}

@Component({
  selector: 'app-all-ekyc',
  templateUrl: './all-ekyc.component.html',
  styleUrls: ['./all-ekyc.component.scss'],
})
export class AllEkycComponent implements OnInit {
  @ViewChild('dataTable') dataTable: any;
  ekycList: IEkycStatResponse[] = [];
  isLoading = false;
  isExporting = false;
  queryModel: KycFilter = new KycFilter(0, 10);
  itemsPerPage = ITEMS_PER_PAGE;
  totalSize = 0;

  // Date range constraints
  maxFromDate: Date = new Date();
  minFromDate: Date | null = null;
  maxToDate: Date = new Date();
  minToDate: Date | null = null;

  // Dialog state
  selectedEkyc: IEkycStatResponse | null = null;
  displayDetailsDialog = false;

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private confirmationService: ConfirmationService,
    private commonService: CommonService,
    private ekycService: EkycService
  ) {}

  ngOnInit(): void {
    this.loadData({ first: 0, rows: this.itemsPerPage });
  }

  loadData(event: LazyLoadEvent): void {
    this.isLoading = true;
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };

    this.ekycService
      .query(this.queryModel)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (response: any) => this.handleListResponse(response),
        error: (error: any) => this.handleListError(error),
      });
  }

  private handleListResponse(response: any): void {
    if (response?.data) {
      this.queryModel.pageNumber = response.data.currentPage;
      this.queryModel.pageSize = response.data.pageSize;
      this.totalSize = response.data.totalElements || response.data.totalItems;
      this.ekycList = response.data.data || response.data.content;
    } else {
      this.ekycList = response;
      this.totalSize = response.length;
    }
  }

  private handleListError(error: any): void {
    console.error('Error loading eKYC data:', error);
    this.alertService.showErrorMessage('Failed to load eKYC data');
    this.ekycList = [];
    this.totalSize = 0;
  }

  onFilter(op: OverlayPanel, event: Event): void {
    if (this.queryModel.fromDate && this.queryModel.toDate) {
      this.formatDateRange();
    }
    if (this.hasActiveFilters()) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.loadData({ first: 0, rows: 10 });
      if (this.dataTable) {
        this.dataTable.reset();
      }
    }
    op.hide();
  }

  private formatDateRange(): void {
    const fromDate = new Date(this.queryModel.fromDate!);
    const toDate = new Date(this.queryModel.toDate!);

    this.queryModel.fromDate = fromDate.toISOString().split('T')[0];
    this.queryModel.toDate = toDate.toISOString().split('T')[0];
  }

  private hasActiveFilters(): boolean {
    return !!(
      this.queryModel.phoneNumber ||
      this.queryModel.nid ||
      this.queryModel.status ||
      (this.queryModel.fromDate && this.queryModel.toDate)
    );
  }

  onReset(op: OverlayPanel, event: Event): void {
    this.resetDateConstraints();
    this.queryModel = new KycFilter(0, 10);
    this.loadData({ first: 0, rows: 10 });
    op.hide();
  }

  private resetDateConstraints(): void {
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
    this.minFromDate = null;
    this.minToDate = null;
  }

  exportEkycList(): void {
    this.isExporting = true;
    const exportParams = { ...this.queryModel, export: true };

    this.ekycService
      .query(exportParams)
      .pipe(finalize(() => (this.isExporting = false)))
      .subscribe({
        next: (data: any) => this.handleExportResponse(data),
        error: (error: any) => this.handleExportError(error),
      });
  }

  private handleExportResponse(data: any): void {
    if (data instanceof Blob) {
      this.downloadFile(data);
    } else {
      console.log('Export data received:', data);
    }
  }

  private handleExportError(error: any): void {
    console.error('Error exporting eKYC data:', error);
    this.alertService.showErrorMessage('Failed to export eKYC data');
  }

  private downloadFile(data: Blob): void {
    const url = window.URL.createObjectURL(data);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ekyc_export_${new Date().getTime()}.xlsx`;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  showDetailsDialog(ekyc: IEkycStatResponse): void {
    if (!ekyc.verificationId) {
      this.alertService.showErrorMessage(
        'Missing required data for viewing details'
      );
      return;
    }

    this.selectedEkyc = ekyc;
    this.ekycService
      .getKycScoreMatchingDetails(
        ekyc.verificationId,
        ekyc.scoreConfigId || null
      )
      .subscribe({
        next: (details: EkycDetails) => this.handleDetailsResponse(details),
        error: (error: any) => this.handleDetailsError(error),
      });
  }

  private handleDetailsResponse(details: EkycDetails): void {
    if (details?.data) {
      this.selectedEkyc = { ...this.selectedEkyc!, data: details.data };
    } else {
      this.selectedEkyc = { ...this.selectedEkyc!, data: [] };
    }
    this.displayDetailsDialog = true;
  }

  private handleDetailsError(error: any): void {
    console.error('Error fetching eKYC details:', error);
    this.alertService.showErrorMessage('Failed to load eKYC details');
    this.displayDetailsDialog = true;
  }
}
