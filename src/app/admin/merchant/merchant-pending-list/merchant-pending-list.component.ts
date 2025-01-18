import { Component } from '@angular/core';
import { LazyLoadEvent } from 'primeng/api';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { KycStatus } from '../../distributor/distributor-list/distributor-list.component';
import { MerchantPendingListService } from './merchant-pending-list.service';

@Component({
  selector: 'app-merchant-pending-list',
  templateUrl: './merchant-pending-list.component.html',
  styleUrls: ['./merchant-pending-list.component.scss'],
})
export class MerchantPendingListComponent {
  merchantPendingList: any[] = [];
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
  selectedMerchant: any;
  kycStatus = KycStatus;
  selectedStatus: KycStatus = KycStatus.KYC_SUBMITTED;

  constructor(
    private merchantPendingListService: MerchantPendingListService,
    private alertService: AlertService,
    protected commonService: CommonService
  ) {}

  ngOnInit(): void {
    this.selectedStatus = KycStatus.KYC_SUBMITTED;
    this.getList();
  }

  protected getList() {
    this.merchantPendingListService
      .getMerchantPendingList({
        status: KycStatus.KYC_SUBMITTED,
        query: this.queryModel,
      })
      .subscribe({
        next: (res) => {
          if (res.responseCode === 'S100000') {
            this.merchantPendingList = [...res.data.data];
            this.queryModel.pageSize = res.data.pageSize;
            this.totalSize = res.data.totalItems;
          } else {
            this.alertService.showErrorMessage('Failed to load merchants');
          }
        },
        error: (error) => {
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
    this.merchantPendingListService
      .updateMerchantStatus(this.selectedMerchant, this.remarks, true)
      .subscribe({
        next: (res) => {
          if (res.responseCode === 'S100000') {
            this.alertService.showSuccessMessage(
              'Merchant approved successfully'
            );
            this.getList(); // Refresh the list
          } else {
            this.alertService.showErrorMessage('Failed to approve merchant');
          }
        },
        error: (error) => {
          this.alertService.showErrorMessage('Failed to approve merchant');
        },
      });
  }

  onReject() {
    this.merchantPendingListService
      .updateMerchantStatus(this.selectedMerchant, this.remarks, false)
      .subscribe({
        next: (res) => {
          if (res.responseCode === 'S100000') {
            this.alertService.showSuccessMessage(
              'Merchant rejected successfully'
            );
            this.getList(); // Refresh the list
          } else {
            this.alertService.showErrorMessage('Failed to reject merchant');
          }
        },
        error: (error) => {
          this.alertService.showErrorMessage('Failed to reject merchant');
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
        return 'All Merchants - KYC Not Submitted';
      case KycStatus.KYC_SUBMITTED:
        return 'All Merchants Pending KYC';
      case KycStatus.KYC_APPROVED:
        return 'All Merchants - KYC Approved';
      case KycStatus.KYC_REJECTED:
        return 'All Merchants - KYC Rejected';
      default:
        return 'All Merchants';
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
