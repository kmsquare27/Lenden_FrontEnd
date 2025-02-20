import { Component, Input, OnInit } from '@angular/core';
import * as saveAs from 'file-saver';
import { LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { DsrFilter, DsrListConfig, KycStatus } from '../../dsr.model';
import { DsrListBaseService } from './dsr-list-base.service';
@Component({
  selector: 'app-dsr-list-base',
  templateUrl: './dsr-list-base.component.html',
  styleUrls: ['./dsr-list-base.component.scss'],
})
export class DsrListBaseComponent implements OnInit {
  @Input() config!: DsrListConfig;

  dsrList: any[] = [];
  totalSize: number = 0;
  remarks: string = '';
  queryModel: DsrFilter = new DsrFilter(0, 10);
  displayDialog: boolean = false;
  selectedDsr: any;
  kycStatus = KycStatus;
  selectedStatus: KycStatus | null = null;
  isExporting: boolean = false;

  constructor(
    protected dsrListService: DsrListBaseService,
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
    const query: any = {
      query: {
        ...this.queryModel,
      },
    };

    // Add status for pending/approved pages or if status is selected in all page
    if (this.selectedStatus) {
      query.status = this.selectedStatus;
    }

    this.dsrListService.getDsrList(query).subscribe({
      next: (res: any) => {
        if (res.responseCode === 'S100000') {
          this.dsrList = [...res.data.data];
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
        } else {
          this.alertService.showErrorMessage('Failed to load DSRs');
        }
      },
      error: () => {
        this.alertService.showErrorMessage('Failed to load DSRs');
      },
    });
  }

  updateDsrStatus(dsr: any) {
    this.selectedDsr = dsr;
    this.remarks = '';
    this.displayDialog = true;
  }

  onApprove() {
    this.dsrListService
      .updateDsrStatus(this.selectedDsr, this.remarks, true)
      .subscribe({
        next: (res) => {
          if (res.responseCode === 'S100000') {
            this.alertService.showSuccessMessage('DSR approved successfully');
            this.getList();
          } else {
            this.alertService.showErrorMessage('Failed to approve DSR');
          }
        },
        error: () => {
          this.alertService.showErrorMessage('Failed to approve DSR');
        },
        complete: () => {
          this.displayDialog = false;
        },
      });
  }

  onReject() {
    this.dsrListService
      .updateDsrStatus(this.selectedDsr, this.remarks, false)
      .subscribe({
        next: (res) => {
          if (res.responseCode === 'S100000') {
            this.alertService.showSuccessMessage('DSR rejected successfully');
            this.getList();
          } else {
            this.alertService.showErrorMessage('Failed to reject DSR');
          }
        },
        error: () => {
          this.alertService.showErrorMessage('Failed to reject DSR');
        },
        complete: () => {
          this.displayDialog = false;
        },
      });
  }

  onFilter(op: OverlayPanel, event: Event) {
    this.getList();
    op.toggle(event);
  }

  onReset(op: OverlayPanel, event: Event) {
    // For all page
    if (this.config.showStatusFilter) {
      this.selectedStatus = null;
      this.queryModel = new DsrFilter(0, 10);
      this.getList();
    }
    // For pending/approved pages
    else {
      this.queryModel = new DsrFilter(0, 10);
      this.getList();
    }
    op.toggle(event);
  }

  protected loadData(event: LazyLoadEvent) {
    if (this.dsrList.length > 0) {
      this.queryModel = {
        ...this.commonService.getPaginationQuery(event, this.queryModel),
      };
      this.getList();
    }
  }
  exportDsrList() {
    if (this.isExporting) return;
    this.isExporting = true;

    if (this.selectedStatus) {
      this.dsrListService
        .exportDsrList({ status: this.selectedStatus })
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
            console.log(err);
            this.alertService.showCommonAlertMessage(
              err.error.responseMessage,
              err.error.responseCode
            );
          },
          complete: () => {
            setTimeout(() => {
              this.isExporting = false;
            }, 3000);
          },
        });
    } else {
      this.dsrListService.exportDsrList({}).subscribe({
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
          console.log(err);
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
        complete: () => {
          setTimeout(() => {
            this.isExporting = false;
          }, 3000);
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
