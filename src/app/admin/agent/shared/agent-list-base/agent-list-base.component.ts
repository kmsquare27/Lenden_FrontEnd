import { Component, Input, ViewChild } from '@angular/core';
import * as saveAs from 'file-saver';
import { LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { AgentFilter, AgentListConfig, KycStatus } from '../../agent.model';
import { AgentListBaseService } from './agent-list-base.service';
@Component({
  selector: 'app-agent-list-base',
  templateUrl: './agent-list-base.component.html',
  styleUrls: ['./agent-list-base.component.scss'],
})
export class AgentListBaseComponent {
  @ViewChild('dataTable') dataTable: any;
  @Input() config!: AgentListConfig;

  agents: any[] = [];
  totalSize: number = 0;
  remarks: string = '';
  queryModel: AgentFilter = new AgentFilter(0, 10);
  displayDialog: boolean = false;
  selectedAgent: any;
  kycStatus = KycStatus;
  selectedStatus: KycStatus | null = null;

  constructor(
    protected agentListService: AgentListBaseService,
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
    this.agentListService.getAgentList(this.queryModel).subscribe({
      next: (res: any) => {
        if (res.responseCode === 'S100000') {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.agents = [...res.data.data];
        } else {
          this.alertService.showErrorMessage('Failed to load agents');
        }
      },
      error: (err: any) => {
        this.alertService.showErrorMessage('Failed to load agents');
      },
    });
  }

  updateAgentStatus(agent: any) {
    this.selectedAgent = agent;
    this.remarks = '';
    this.displayDialog = true;
  }

  onApprove() {
    this.agentListService
      .updateAgentStatus(this.selectedAgent, this.remarks, true)
      .subscribe({
        next: (res) => {
          if (res.responseCode === 'S100000') {
            this.alertService.showSuccessMessage('Agent approved successfully');
            this.getList();
          } else {
            this.alertService.showErrorMessage('Failed to approve agent');
          }
        },
        error: () => {
          this.alertService.showErrorMessage('Failed to approve agent');
        },
        complete: () => {
          this.displayDialog = false;
        },
      });
  }

  onReject() {
    this.agentListService
      .updateAgentStatus(this.selectedAgent, this.remarks, false)
      .subscribe({
        next: (res) => {
          if (res.responseCode === 'S100000') {
            this.alertService.showSuccessMessage('Agent rejected successfully');
            this.getList();
          } else {
            this.alertService.showErrorMessage('Failed to reject agent');
          }
        },
        error: () => {
          this.alertService.showErrorMessage('Failed to reject agent');
        },
        complete: () => {
          this.displayDialog = false;
        },
      });
  }

  onFilter(op: OverlayPanel, event: Event) {
    event.preventDefault();
    this.getList();
    if (this.dataTable) {
      this.dataTable.reset();
    }
    op.hide();
  }

  onReset(op: OverlayPanel, event: Event) {
    event.preventDefault();
    this.queryModel = new AgentFilter(0, 10);
    this.getList();
    if (this.dataTable) {
      this.dataTable.reset();
    }
    op.hide();
  }

  protected loadData(event: LazyLoadEvent) {
    if (this.agents.length > 0) {
      this.queryModel = {
        ...this.commonService.getPaginationQuery(event, this.queryModel),
      };
      this.getList();
    }
  }

  exportAgentList() {
    if (this.selectedStatus) {
      this.agentListService
        .exportAgentList({ status: this.selectedStatus })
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
        });
    } else {
      this.agentListService.exportAgentList({}).subscribe({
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
