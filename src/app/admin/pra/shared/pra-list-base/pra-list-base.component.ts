import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { saveAs } from 'file-saver';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { PraListBaseService } from '../../pra-list-base.service';
import { KycStatus, PRAFilter, PRAListConfig } from '../../pra.model';

@Component({
    selector: 'app-pra-list-base',
    templateUrl: './pra-list-base.component.html',
    styleUrls: ['./pra-list-base.component.scss'],
    standalone: false
})
export class PraListBaseComponent implements OnInit {
  @ViewChild('dataTable') dataTable: any;
  @ViewChild('op') filterPanel!: OverlayPanel;
  @Input() config!: PRAListConfig;

  PRAs: any[] = [];
  totalSize: number = 0;
  remarks: string = '';
  queryModel: PRAFilter = new PRAFilter(0, 10);
  displayDialog: boolean = false;
  selectedMerchant: any;
  kycStatus = KycStatus;
  selectedStatus: KycStatus | null = null;
  isExporting: boolean = false;

  constructor(
    protected PRAListBaseService: PraListBaseService,
    protected alertService: AlertService,
    protected commonService: CommonService
  ) {}

  ngOnInit(): void {
    if (!this.config.showStatusFilter && this.config.defaultStatus) {
      this.selectedStatus = this.config.defaultStatus;
      this.getList();
    } else if (this.config.showStatusFilter) {
      this.getList();
    }
  }

  protected getList() {
    // Create a new query model with all current filter values
    const queryParams = {
      ...this.queryModel,
      status: this.selectedStatus,
    };

    // Ensure page number is set properly
    if (this.dataTable && queryParams.pageNumber === 0) {
      this.dataTable.first = 0;
    }

    this.PRAListBaseService.getPRAList(queryParams).subscribe({
      next: (res: any) => {
        if (res.responseCode === 'S100000') {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.PRAs = [...res.data.data];

          // Ensure we are on the first page when data is changed by filter
          if (
            this.dataTable &&
            this.dataTable.first !== 0 &&
            this.queryModel.pageNumber === 0
          ) {
            setTimeout(() => {
              this.dataTable.first = 0;
            });
          }
        } else {
          this.alertService.showErrorMessage('Failed to load PRA');
        }
      },
      error: (err: any) => {
        this.alertService.showErrorMessage('Failed to load PRA');
      },
    });
  }

  updateMerchantStatus(merchant: any) {
    this.selectedMerchant = merchant;
    this.remarks = '';
    this.displayDialog = true;
  }

  onStatusUpdate(status: 'Approved' | 'Rejected' | 'Reverted') {
    const statusMessages = {
      Approved: {
        success: 'PRA approved successfully',
        error: 'Failed to approve PRA',
      },
      Rejected: {
        success: 'PRA rejected successfully',
        error: 'Failed to reject PRA',
      },
      Reverted: {
        success: 'PRA reverted successfully',
        error: 'Failed to revert PRA',
      },
    };

    this.PRAListBaseService.updatePRAStatus(
      this.selectedMerchant,
      this.remarks,
      status
    ).subscribe({
      next: (res) => {
        if (res.responseCode === 'S100000') {
          this.alertService.showSuccessMessage(statusMessages[status].success);
          this.resetPaginationAndRefresh();
        } else {
          this.alertService.showErrorMessage(res.responseMessage);
        }
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(statusMessages[status].error);
      },
      complete: () => {
        this.displayDialog = false;
      },
    });
  }

  onApprove() {
    this.onStatusUpdate('Approved');
  }

  onReject() {
    this.onStatusUpdate('Rejected');
  }

  onRevert() {
    this.onStatusUpdate('Reverted');
  }

  private resetPaginationAndRefresh() {
    // Reset pagination to first page
    this.queryModel.pageNumber = 0;
    if (this.dataTable) {
      this.dataTable.first = 0;
    }
    this.getList();
  }

  onFilter(op: OverlayPanel, event: Event) {
    event.preventDefault();

    // Reset pagination explicitly
    this.queryModel.pageNumber = 0;
    this.queryModel.pageSize = 10;

    // Important: Set first to 0 directly on the table
    if (this.dataTable) {
      this.dataTable.first = 0;
    }

    // Get filtered data
    this.getList();
    op.hide();
  }

  onReset(op: OverlayPanel, event: Event) {
    event.preventDefault();
    this.queryModel = new PRAFilter(0, 10);
    this.selectedStatus = this.config.defaultStatus || null;

    // Important: Set first to 0 directly on the table
    if (this.dataTable) {
      this.dataTable.first = 0;
    }

    this.getList();
    op.hide();
  }

  protected loadData(event: TableLazyLoadEvent) {
    // Only update pagination when not filtering/resetting
    if (this.PRAs.length > 0) {
      this.queryModel = {
        ...this.commonService.getPaginationQuery(event, this.queryModel),
      };
      this.getList();
    }
  }

  exportMerchantList() {
    if (this.isExporting) return;
    this.isExporting = true;
    const exportParams = {
      ...this.queryModel,
      status: this.selectedStatus,
    };

    this.PRAListBaseService.exportPRAList(exportParams).subscribe({
      next: (res: any) => {
        this.downloadFile(res);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
      complete: () => {
        this.isExporting = false;
      },
    });
  }

  downloadFile(res: any) {
    const fileName = `${
      this.selectedStatus ? this.selectedStatus : this.config.title
    } List ${new Date().toISOString().split('T')[0]}`;
    const blob = new Blob([res], { type: 'application/xlsx' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/xlsx',
    });
    saveAs(file);
  }
}
