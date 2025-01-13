import { Component } from '@angular/core';
import { LazyLoadEvent } from 'primeng/api';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { DistributionListService } from './distribution-list.service';

export enum KycStatus {
  KYC_NOT_SUBMITTED = 'KYC_NOT_SUBMITTED',
  KYC_SUBMITTED = 'KYC_SUBMITTED',
  KYC_APPROVED = 'KYC_APPROVED',
  KYC_REJECTED = 'KYC_REJECTED',
}

export interface KycStatusDetail {
  code: number;
  level: string;
  status: KycStatus;
}

export const KYC_STATUS_MAP: Record<KycStatus, KycStatusDetail> = {
  [KycStatus.KYC_NOT_SUBMITTED]: {
    code: 1,
    level: 'BASIC',
    status: KycStatus.KYC_NOT_SUBMITTED,
  },
  [KycStatus.KYC_SUBMITTED]: {
    code: 2,
    level: 'INTERMEDIATE',
    status: KycStatus.KYC_SUBMITTED,
  },
  [KycStatus.KYC_APPROVED]: {
    code: 3,
    level: 'GRADUATE',
    status: KycStatus.KYC_APPROVED,
  },
  [KycStatus.KYC_REJECTED]: {
    code: 4,
    level: 'REJECTED',
    status: KycStatus.KYC_REJECTED,
  },
};
@Component({
  selector: 'app-distributor-list',
  templateUrl: './distributor-list.component.html',
  styleUrls: ['./distributor-list.component.scss'],
})
export class DistributorListComponent {
  distributors: any[] = [];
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
  selectedDistributor: any;
  kycStatus = KycStatus;
  selectedStatus: KycStatus = KycStatus.KYC_SUBMITTED;

  constructor(
    private distributorListService: DistributionListService,
    private alertService: AlertService,
    protected commonService: CommonService
  ) {}

  ngOnInit(): void {
    this.selectedStatus = KycStatus.KYC_SUBMITTED;
    this.getList(); // Load data initially
  }

  protected getList() {
    this.distributorListService
      .getDistributorList({
        status: this.selectedStatus,
        query: this.queryModel,
      })
      .subscribe({
        next: (res) => {
          if (res.responseCode === 'S100000') {
            this.distributors = [...res.data.data];
            this.queryModel.pageSize = res.data.pageSize;
            this.totalSize = res.data.totalItems;
          } else {
            this.alertService.showErrorMessage('Failed to load distributors');
          }
        },
        error: (error) => {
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
            this.getList(); // Refresh the list
          } else {
            this.alertService.showErrorMessage('Failed to approve distributor');
          }
        },
        error: (error) => {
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
            this.getList(); // Refresh the list
          } else {
            this.alertService.showErrorMessage('Failed to reject distributor');
          }
        },
        error: (error) => {
          this.alertService.showErrorMessage('Failed to reject distributor');
        },
        complete: () => {
          this.displayDialog = false;
        },
      });
  }

  // // Helper method to get status details
  // getStatusDetails(status: KycStatus): KycStatusDetail {
  //   return KYC_STATUS_MAP[status];
  // }

  // Method to change status filter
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
        return 'All Distributors - KYC Not Submitted';
      case KycStatus.KYC_SUBMITTED:
        return 'All Distributors Pending KYC';
      case KycStatus.KYC_APPROVED:
        return 'All Distributors - KYC Approved';
      case KycStatus.KYC_REJECTED:
        return 'All Distributors - KYC Rejected';
      default:
        return 'All Distributors';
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
