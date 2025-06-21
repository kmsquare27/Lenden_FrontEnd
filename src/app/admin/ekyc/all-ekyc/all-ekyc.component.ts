import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ConfirmationService, LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { KycFilter } from '../ekyc.model';
import { EkycService } from '../ekyc.service';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';

@Component({
  selector: 'app-all-ekyc',
  templateUrl: './all-ekyc.component.html',
  styleUrls: ['./all-ekyc.component.scss'],
})
export class AllEkycComponent {
  ekycList: any[] = [];
  isLoading = false;
  isExporting = false;

  queryModel: KycFilter = new KycFilter(0, 10);

  itemsPerPage = ITEMS_PER_PAGE;
  totalSize = 0;

  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;

  selectedEkyc: any = null;
  displayDetailsDialog: boolean = false;

  constructor(
    public router: Router,
    protected activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    protected confirmationService: ConfirmationService,
    protected commonService: CommonService,
    protected ekycService: EkycService
  ) {}

  ngOnInit(): void {
    // Initial setup if needed
  }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  protected getList() {
    this.isLoading = true;
    this.ekycService.query(this.queryModel).subscribe({
      next: (res: any) => {
        if (res && res.data) {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalElements || res.data.totalItems;
          this.ekycList = [...(res.data.data || res.data.content)];
        } else {
          // Handle direct array response if applicable
          this.ekycList = [...res];
          this.totalSize = res.length;
        }
        this.isLoading = false;
      },
      error: (err: any) => {
        console.error('Error loading eKYC data:', err);
        this.ekycList = [];
        this.totalSize = 0;
        this.isLoading = false;
      },
    });
  }

  protected loadData(event: LazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    console.log('Query Model:', this.queryModel);
    this.getList();
  }

  protected onFilter(op: OverlayPanel, event: Event) {
    // Format dates if present
    if (this.queryModel.fromDate && this.queryModel.toDate) {
      this.queryModel.fromDate = new Date(this.queryModel.fromDate);
      this.queryModel.toDate = new Date(this.queryModel.toDate);

      this.queryModel.fromDate = this.queryModel.fromDate
        ? this.queryModel.fromDate.toISOString().split('T')[0]
        : '';
      this.queryModel.toDate = this.queryModel.toDate
        ? this.queryModel.toDate.toISOString().split('T')[0]
        : '';
    }

    // Check if any filter is applied
    if (
      this.queryModel.phoneNumber ||
      this.queryModel.nid ||
      this.queryModel.status ||
      (this.queryModel.fromDate && this.queryModel.toDate)
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
    this.queryModel = new KycFilter(0, 10);
    this.getList();
    op.hide();
  }

  exportEkycList() {
    this.isExporting = true;

    // Create export params
    const exportParams = { ...this.queryModel, export: true };

    this.ekycService.query(exportParams).subscribe({
      next: (data) => {
        // Handle the export data based on your API implementation
        if (data instanceof Blob) {
          this.downloadFile(data);
        } else {
          // Process data for export if needed
          console.log('Export data received:', data);
        }
        this.isExporting = false;
      },
      error: (err) => {
        console.error('Error exporting eKYC data:', err);
        this.alertService.showErrorMessage('Failed to export eKYC data');
        this.isExporting = false;
      },
    });
  }

  private downloadFile(data: Blob): void {
    const url = window.URL.createObjectURL(data);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ekyc_export_${new Date().getTime()}.xlsx`;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  showDetailsDialog(ekyc: any) {
    this.selectedEkyc = ekyc;

    // In a real application, you might want to fetch additional details for the selected eKYC
    this.ekycService.getKycScoreMatchingDetails(ekyc.verificationId, ekyc.scoreConfigId).subscribe(
      (details: any) => {
        // Merge the details with the selected eKYC or replace it entirely
        this.selectedEkyc = { ...this.selectedEkyc, ...details };
        this.displayDetailsDialog = true;
      },
      (error) => {
        console.error('Error fetching eKYC details:', error);
        // Still show the dialog with the data we have
        this.displayDetailsDialog = true;
      }
    );
  }
}
