import { Component } from '@angular/core';
import { ConfirmationService } from 'primeng/api';
import { AlertService } from 'src/app/shared/services/alert.service';
import { DistributionListService } from './distribution-list.service';

@Component({
  selector: 'app-distributor-list',
  templateUrl: './distributor-list.component.html',
  styleUrls: ['./distributor-list.component.scss'],
})
export class DistributorListComponent {
  distributors: any[] = [];
  totalSize: number = 0;
  queryModel: any = {
    pageSize: 10,
  };

  constructor(
    private distributorListService: DistributionListService,
    private confirmationService: ConfirmationService,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    this.distributorListService.getDistributorList().subscribe({
      next: (res) => {
        if (res.responseCode === 'S100000') {
          this.distributors = res.data.data;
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

  confirmApproval(distributor: any) {
    this.confirmationService.confirm({
      message: 'Do you want to approve?',
      accept: () => {
        this.distributorListService
          .approveDistributor(distributor.phoneNumber)
          .subscribe({
            next: (res) => {
              if (res.responseCode === 'S100000') {
                this.loadData();
                this.alertService.showSuccessMessage(
                  'Distributor approved successfully'
                );
              } else {
                this.alertService.showErrorMessage(
                  'Failed to approve distributor'
                );
              }
            },
            error: (error) => {
              this.alertService.showErrorMessage(
                'Failed to approve distributor'
              );
            },
          });
      },
    });
  }
}
