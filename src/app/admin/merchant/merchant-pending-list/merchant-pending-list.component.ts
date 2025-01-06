import { Component } from '@angular/core';
import { ConfirmationService } from 'primeng/api';
import { AlertService } from 'src/app/shared/services/alert.service';
import { MerchantPendingListService } from './merchant-pending-list.service';

@Component({
  selector: 'app-merchant-pending-list',
  templateUrl: './merchant-pending-list.component.html',
  styleUrls: ['./merchant-pending-list.component.scss'],
})
export class MerchantPendingListComponent {
  merchantPendingList: any[] = [];
  totalSize: number = 0;
  queryModel: any = {
    pageSize: 10,
  };

  constructor(
    private merchantPendingListService: MerchantPendingListService,
    private confirmationService: ConfirmationService,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    this.merchantPendingListService.getMerchantPendingList().subscribe({
      next: (res) => {
        if (res.responseCode === 'S100000') {
          this.merchantPendingList = res.data.data;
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

  confirmApproval(merchant: any) {
    this.confirmationService.confirm({
      message: 'Do you want to approve?',
      accept: () => {
        this.merchantPendingListService
          .approveMerchant(merchant.phoneNumber)
          .subscribe({
            next: (res) => {
              if (res.responseCode === 'S100000') {
                this.loadData();
                this.alertService.showSuccessMessage(
                  'Merchant approved successfully'
                );
              } else {
                this.alertService.showErrorMessage(
                  'Failed to approve merchant'
                );
              }
            },
            error: (error) => {
              this.alertService.showErrorMessage('Failed to approve merchant');
            },
          });
      },
    });
  }
}
