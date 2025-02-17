import { Component, Input, OnInit } from '@angular/core';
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
  @Input() config!: DistributorListConfig;

  distributors: any[] = [];
  totalSize: number = 0;
  remarks: string = '';
  queryModel: DistributorFilter = new DistributorFilter(0, 10);
  displayDialog: boolean = false;
  selectedDistributor: any;
  kycStatus = KycStatus;
  selectedStatus: KycStatus | null = null;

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
    const query: any = {
      query: {
        ...this.queryModel,
      },
    };

    // Add status for pending/approved pages or if status is selected in all page
    if (this.selectedStatus) {
      query.status = this.selectedStatus;
    }

    this.distributorListService.getDistributorList(query).subscribe({
      next: (res: any) => {
        if (res.responseCode === 'S100000') {
          this.distributors = [...res.data.data];
           this.queryModel.pageNumber = res.data.currentPage;
           this.queryModel.pageSize = res.data.pageSize;
           this.totalSize = res.data.totalItems;
        } else {
          this.alertService.showErrorMessage('Failed to load distributors');
        }
      },
      error: () => {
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
    this.getList();
    op.toggle(event);
  }

  onReset(op: OverlayPanel, event: Event) {
    // For all page
    if (this.config.showStatusFilter) {
      this.selectedStatus = null;
      this.queryModel = new DistributorFilter(0, 10);
      this.getList();
    }
    // For pending/approved pages
    else {
      this.queryModel = new DistributorFilter(0, 10);
      this.getList();
    }
    op.toggle(event);
  }

  protected loadData(event: LazyLoadEvent) {
    if (this.distributors.length > 0) {
      this.queryModel = {
        ...this.commonService.getPaginationQuery(event, this.queryModel),
      };
      this.getList();
    }
  }
}
