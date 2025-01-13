import { Component } from '@angular/core';
import { ConfirmationService, LazyLoadEvent } from 'primeng/api';
import { AlertService } from 'src/app/shared/services/alert.service';
import { KycStatus } from '../../distributor/distributor-list/distributor-list.component';
import { AgentListService } from './agent-list.service';
import { CommonService } from 'src/app/shared/services/common.service';

@Component({
  selector: 'app-agent-list',
  templateUrl: './agent-list.component.html',
  styleUrls: ['./agent-list.component.scss'],
})
export class AgentListComponent {
  agentList: any[] = [];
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
    private agentListService: AgentListService,
    private alertService: AlertService,
    protected commonService: CommonService
  ) {}

  ngOnInit(): void {
    this.selectedStatus = KycStatus.KYC_SUBMITTED;
    this.getList();
  }

  protected getList() {
    this.agentListService
      .getAgentList({ status: KycStatus.KYC_SUBMITTED, query: this.queryModel })
      .subscribe({
        next: (res) => {
          if (res.responseCode === 'S100000') {
            this.agentList = [...res.data.data];
            this.queryModel.pageSize = res.data.pageSize;
            this.totalSize = res.data.totalItems;
          } else {
            this.alertService.showErrorMessage('Failed to load agents');
          }
        },
        error: (error) => {
          this.alertService.showErrorMessage('Failed to load agents');
        },
      });
  }

  updateAgentStatus(agent: any) {
    this.selectedDistributor = agent;
    this.remarks = '';
    this.displayDialog = true;
  }
  onApprove() {
    this.agentListService
      .updateAgentStatus(this.selectedDistributor, this.remarks, true)
      .subscribe({
        next: (res) => {
          if (res.responseCode === 'S100000') {
            this.alertService.showSuccessMessage('Agent approved successfully');
            this.getList(); // Refresh the list
          } else {
            this.alertService.showErrorMessage('Failed to approve agent');
          }
        },
        error: (error) => {
          this.alertService.showErrorMessage('Failed to approve agent');
        },
      });
  }

  onReject() {
    this.agentListService
      .updateAgentStatus(this.selectedDistributor, this.remarks, false)
      .subscribe({
        next: (res) => {
          if (res.responseCode === 'S100000') {
            this.alertService.showSuccessMessage('Agent rejected successfully');
            this.getList(); // Refresh the list
          } else {
            this.alertService.showErrorMessage('Failed to reject agent');
          }
        },
        error: (error) => {
          this.alertService.showErrorMessage('Failed to reject agent');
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
        return 'All Agents - KYC Not Submitted';
      case KycStatus.KYC_SUBMITTED:
        return 'All Agents Pending KYC';
      case KycStatus.KYC_APPROVED:
        return 'All Distributors - KYC Approved';
      case KycStatus.KYC_REJECTED:
        return 'All Agents - KYC Rejected';
      default:
        return 'All Agents';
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
