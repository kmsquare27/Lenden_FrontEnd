import { Component, Input, OnInit, ViewChild } from '@angular/core';
import saveAs from 'file-saver';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { USER_TYPE_LIST } from 'src/app/shared/common/common.constant';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import {
  DistributorFilter,
  DistributorListConfig,
  KycStatus,
} from '../../distributor.model';
import { DistributorListBaseService } from './distributor-list-base.service';

@Component({
    selector: 'app-distributor-list-base',
    templateUrl: './distributor-list-base.component.html',
    styleUrls: ['./distributor-list-base.component.scss'],
    standalone: false
})
export class DistributorListBaseComponent implements OnInit {
  @ViewChild('dataTable') dataTable: any;
  @ViewChild('op') filterPanel!: OverlayPanel;
  @Input() config!: DistributorListConfig;

  distributors: any[] = [];
  totalSize: number = 0;
  remarks: string = '';
  queryModel: DistributorFilter = new DistributorFilter(0, 10);
  displayDialog: boolean = false;
  selectedDistributor: any;
  kycStatus = KycStatus;
  selectedStatus: KycStatus | null = null;
  isExporting: boolean = false;
  userTypeOptions = USER_TYPE_LIST;

  constructor(
    protected distributorListService: DistributorListBaseService,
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
    const queryParams = {
      ...this.queryModel,
      status: this.selectedStatus,
    };

    if (this.dataTable && queryParams.pageNumber === 0) {
      this.dataTable.first = 0;
    }

    this.distributorListService.getDistributorList(queryParams).subscribe({
      next: (res: any) => {
        if (res.responseCode === 'S100000') {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.distributors = [...res.data.data];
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
          this.alertService.showErrorMessage('Failed to load distributors');
        }
      },
      error: (err: any) => {
        this.alertService.showErrorMessage('Failed to load distributors');
      },
    });
  }

  updateDistributorStatus(distributor: any) {
    this.selectedDistributor = distributor;
    this.remarks = '';
    this.displayDialog = true;
  }

onStatusUpdate(status: 'Approved' | 'Rejected' | 'Reverted') {
    const statusMessages = {
      Approved: {
        success: 'Distributor approved successfully',
        error: 'Failed to approve distributor',
      },
      Rejected: {
        success: 'Distributor rejected successfully',
        error: 'Failed to reject distributor',
      },
      Reverted: {
        success: 'Distributor reverted successfully',
        error: 'Failed to revert distributor',
      },
    }

    this.distributorListService
      .updateDistributorStatus(this.selectedDistributor, this.remarks, status)
      .subscribe({
        next: (res) => {
          if (res.responseCode === 'S100000') {
            this.alertService.showSuccessMessage(
              statusMessages[status].success
            );
            this.resetPaginationAndRefresh();
          } else {
            this.alertService.showErrorMessage(statusMessages[status].error);
          }
        },
        error: () => {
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
    this.queryModel = new DistributorFilter(0, 10);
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
    if (this.distributors.length > 0) {
      this.queryModel = {
        ...this.commonService.getPaginationQuery(event, this.queryModel),
      };
      this.getList();
    }
  }

  exportDistributorList() {
    if (this.isExporting) return;
    this.isExporting = true;
    const exportParams = {
      ...this.queryModel,
      status: this.selectedStatus,
    };

    this.distributorListService.exportDistributorList(exportParams).subscribe({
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
