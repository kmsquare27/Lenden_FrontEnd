import { Component, Input, OnInit, ViewChild } from '@angular/core';
import * as saveAs from 'file-saver';
import { LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import {
  KycStatus,
  MerchantFilter,
  MerchantListConfig,
} from '../../merchant.model';
import { MerchantListBaseService } from './merchant-list-base.service';

@Component({
  selector: 'app-merchant-list-base',
  templateUrl: './merchant-list-base.component.html',
  styleUrls: ['./merchant-list-base.component.scss'],
})
export class MerchantListBaseComponent implements OnInit {
  @Input() config!: MerchantListConfig;
  @ViewChild('dataTable') dataTable: any;
  @ViewChild('op') filterPanel!: OverlayPanel;

  merchants: any[] = [];
  totalSize: number = 0;
  remarks: string = '';
  queryModel: MerchantFilter = new MerchantFilter(0, 10);
  displayDialog: boolean = false;
  selectedMerchant: any;
  kycStatus = KycStatus;
  selectedStatus: KycStatus | null = null;
  isExporting: boolean = false;

  constructor(
    protected merchantListBaseService: MerchantListBaseService,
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
    if (this.selectedStatus) {
      this.queryModel.status = this.selectedStatus;
    }

    // Ensure page number is set properly
    if (this.dataTable && this.queryModel.pageNumber === 0) {
      this.dataTable.first = 0;
    }

    this.merchantListBaseService.getMerchantList(this.queryModel).subscribe({
      next: (res: any) => {
        if (res.responseCode === 'S100000') {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.merchants = [...res.data.data];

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
          this.alertService.showErrorMessage('Failed to load merchants');
        }
      },
      error: (err: any) => {
        this.alertService.showErrorMessage('Failed to load merchants');
      },
    });
  }

  updateMerchantStatus(merchant: any) {
    this.selectedMerchant = merchant;
    this.remarks = '';
    this.displayDialog = true;
  }

  onApprove() {
    this.merchantListBaseService
      .updateMerchantStatus(this.selectedMerchant, this.remarks, true)
      .subscribe({
        next: (res) => {
          if (res.responseCode === 'S100000') {
            this.alertService.showSuccessMessage(
              'Merchant approved successfully'
            );
            this.getList();
          } else {
            this.alertService.showErrorMessage(res.responseMessage);
          }
        },
        error: (err: any) => {
          this.alertService.showErrorMessage('Failed to approve merchant');
        },
        complete: () => {
          this.displayDialog = false;
        },
      });
  }

  onReject() {
    this.merchantListBaseService
      .updateMerchantStatus(this.selectedMerchant, this.remarks, false)
      .subscribe({
        next: (res) => {
          if (res.responseCode === 'S100000') {
            this.alertService.showSuccessMessage(
              'Merchant rejected successfully'
            );
            this.getList();
          } else {
            this.alertService.showErrorMessage('Failed to reject merchant');
          }
        },
        error: () => {
          this.alertService.showErrorMessage('Failed to reject merchant');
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
    this.queryModel = new MerchantFilter(0, 10);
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
    if (this.merchants.length > 0) {
      this.queryModel = {
        ...this.commonService.getPaginationQuery(event, this.queryModel),
      };
      this.getList();
    }
  }

  exportMerchantList() {
    if (this.isExporting) return;
    this.isExporting = true;

    if (this.selectedStatus) {
      this.merchantListBaseService
        .exportMerchantList({ status: this.selectedStatus })
        .subscribe({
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
    } else {
      this.merchantListBaseService.exportMerchantList({}).subscribe({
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
