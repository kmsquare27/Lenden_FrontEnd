import { Component } from '@angular/core';
import { ConfirmationService } from 'primeng/api';
import { AlertService } from 'src/app/shared/services/alert.service';
import { AgentListService } from './agent-list.service';

@Component({
  selector: 'app-agent-list',
  templateUrl: './agent-list.component.html',
  styleUrls: ['./agent-list.component.scss'],
})
export class AgentListComponent {
  agentList: any[] = [];
  totalSize: number = 0;
  queryModel: any = {
    pageSize: 10,
  };

  constructor(
    private agentListService: AgentListService,
    private confirmationService: ConfirmationService,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    this.agentListService.getAgentList().subscribe({
      next: (res) => {
        if (res.responseCode === 'S100000') {
          this.agentList = res.data.data;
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

  confirmApproval(agent: any) {
    this.confirmationService.confirm({
      message: 'Do you want to approve?',
      accept: () => {
        this.agentListService.approveAgent(agent.phoneNumber).subscribe({
          next: (res) => {
            if (res.responseCode === 'S100000') {
              this.loadData();
              this.alertService.showSuccessMessage(
                'Agent approved successfully'
              );
            } else {
              this.alertService.showErrorMessage('Failed to approve agent');
            }
          },
          error: (error) => {
            this.alertService.showErrorMessage('Failed to approve agent');
          },
        });
      },
    });
  }
}
