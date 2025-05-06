import { Component, Input, OnInit, ViewChild } from '@angular/core';
import * as saveAs from 'file-saver';
import { LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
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

  constructor(
    protected distributorListService: DistributorListBaseService,
    protected alertService: AlertService,
    protected commonService: CommonService
  ) {}

  ngOnInit(): void {
    // For pending and approved pages, set default status and load data
    if (!this.config.showStatusFilter && this.config.defaultStatus) {
      this.selectedStatus = this.config.defaultStatus;
      this.getList();
    } else if (this.config.showStatusFilter) {
      // For all page, load all data initially
      this.getList();
    }
  }

  protected getList() {
    if (this.selectedStatus) {
      this.queryModel.status = this.selectedStatus;
    }

    // Ensure page number is set properly
    if (this.dataTable && this.queryModel.pageNumber === 0) {
      this.dataTable.first = 0;
    }

    this.distributorListService.getDistributorList(this.queryModel).subscribe({
      next: (res: any) => {
        if (res.responseCode === 'S100000') {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.distributors = [...res.data.data];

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

  onApprove() {
    this.distributorListService
      .updateDistributorStatus(this.selectedDistributor, this.remarks, true)
      .subscribe({
        next: (res) => {
          if (res.responseCode === 'S100000') {
            this.alertService.showSuccessMessage(
              'Distributor approved successfully'
            );
            this.getList();
          } else {
            this.alertService.showErrorMessage('Failed to approve distributor');
          }
        },
        error: () => {
          this.alertService.showErrorMessage('Failed to approve distributor');
        },
        complete: () => {
          this.displayDialog = false;
        },
      });
  }

  onReject() {
    this.distributorListService
      .updateDistributorStatus(this.selectedDistributor, this.remarks, false)
      .subscribe({
        next: (res) => {
          if (res.responseCode === 'S100000') {
            this.alertService.showSuccessMessage(
              'Distributor rejected successfully'
            );
            this.getList();
          } else {
            this.alertService.showErrorMessage('Failed to reject distributor');
          }
        },
        error: () => {
          this.alertService.showErrorMessage('Failed to reject distributor');
        },
        complete: () => {
          this.displayDialog = false;
        },
      });
  }

  onFilter(op: OverlayPanel, event: Event) {
    event.preventDefault();

    // Only apply filter if at least one filter condition is set
    if (this.selectedStatus || this.queryModel.userIdentity) {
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

  protected loadData(event: LazyLoadEvent) {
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

    if (this.selectedStatus) {
      this.distributorListService
        .exportDistributorList({ status: this.selectedStatus })
        .subscribe({
          next: (res: any) => {
            if (res.body.responseCode !== 'S100000') {
              console.log(res);
              this.alertService.showCommonAlertMessage(
                res.body.responseMessage,
                res.body.responseCode
              );
              return;
            }
            this.downloadFile(res);
          },
          error: (err: any) => {
            console.log(err);
            this.alertService.showCommonAlertMessage(
              err.error.responseMessage,
              err.error.responseCode
            );
          },
          complete: () => {
            this.isExporting = false;
          },
        });
    } else {
      this.distributorListService.exportDistributorList({}).subscribe({
        next: (res: any) => {
          if (res.body.responseCode !== 'S100000') {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            return;
          }
          this.downloadFile(res);
        },
        error: (err: any) => {
          console.log(err);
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
