import { Component } from '@angular/core';
import { LazyLoadEvent } from 'primeng/api';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { KycStatus } from '../../distributor/distributor-list/distributor-list.component';
import { DsrListService } from './dsr-list.service';

@Component({
  selector: 'app-dsr-list',
  templateUrl: './dsr-list.component.html',
  styleUrls: ['./dsr-list.component.scss'],
})
export class DsrListComponent {
  dsrList: any[] = [];
  totalSize: number = 0;
  isApproved: boolean = true;
  remarks: string = '';
  queryModel = {
    pageNumber: 0,
    pageSize: 10,
    sortBy: 'id',
    sortOrder: 'desc',
  };
  displayDialog: boolean = false;
  selectedDsr: any;
  kycStatus = KycStatus;
  selectedStatus: KycStatus = KycStatus.KYC_SUBMITTED;

  constructor(
    private dsrListService: DsrListService,
    private alertService: AlertService,
    protected commonService: CommonService
  ) {}

  ngOnInit(): void {
    this.selectedStatus = KycStatus.KYC_SUBMITTED;
    this.getList();
  }

  protected getList() {
    this.dsrListService
      .getDsrList({
        status: this.selectedStatus,
        query: this.queryModel,
      })
      .subscribe({
        next: (res) => {
          if (res.responseCode === 'S100000') {
            this.dsrList = [...res.data.data];
            this.queryModel.pageSize = res.data.pageSize;
            this.totalSize = res.data.totalItems;
          } else {
            this.alertService.showErrorMessage('Failed to load DSRs');
          }
        },
        error: (error) => {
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
        error: (error) => {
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
        error: (error) => {
          this.alertService.showErrorMessage('Failed to reject DSR');
        },
        complete: () => {
          this.displayDialog = false;
        },
      });
  }

  onStatusChange(status: KycStatus) {
    this.selectedStatus = status;
    this.getList();
  }

  onFilter(op: any, event: any) {
    this.getList();
    op.hide();
  }

  onReset(op: any, event: any) {
    this.selectedStatus = KycStatus.KYC_SUBMITTED;
    this.getList();
    op.hide();
  }

  getHeaderTitle(): string {
    switch (this.selectedStatus) {
      case KycStatus.KYC_NOT_SUBMITTED:
        return 'All DSRs   - KYC Not Submitted';
      case KycStatus.KYC_SUBMITTED:
        return 'All DSRs Pending KYC';
      case KycStatus.KYC_APPROVED:
        return 'All DSRs - KYC Approved';
      case KycStatus.KYC_REJECTED:
        return 'All DSRs - KYC Rejected';
      default:
        return 'All DSRs';
    }
  }
  protected loadData(event: LazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
      pageNumber: 0,
    };
    this.getList();
  }
}
