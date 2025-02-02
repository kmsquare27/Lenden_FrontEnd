import { Component } from '@angular/core';
import { AGENT_LIST_CONFIGS, AgentFilter } from '../agent.model';
import { AgentListBaseComponent } from '../shared/agent-list-base/agent-list-base.component';
import { AgentListBaseService } from '../shared/agent-list-base/agent-list-base.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

@Component({
  selector: 'app-all-agent',
  templateUrl: '../shared/agent-list-base/agent-list-base.component.html',
  styleUrls: ['../shared/agent-list-base/agent-list-base.component.scss']
})
export class AllAgentComponent extends AgentListBaseComponent {
  constructor(
    protected override agentListService: AgentListBaseService,
    protected override alertService: AlertService,
    protected override commonService: CommonService
  ) {
    super(agentListService, alertService, commonService);
    this.config = AGENT_LIST_CONFIGS['all'];
  }

  override getList() {
    const query = {
      query: {
        ...this.queryModel,
        userIdentity: this.queryModel.userIdentity || undefined,
      },
      status: this.selectedStatus || undefined,
    };

    this.agentListService.getAgentList(query).subscribe({
      next: (res: any) => {
        if (res.responseCode === 'S100000') {
          this.agents = [...res.data.data];
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
        } else {
          this.alertService.showErrorMessage('Failed to load agents');
        }
      },
      error: () => {
        this.alertService.showErrorMessage('Failed to load agents');
      },
    });
  }

  override onReset(op: any, event: Event) {
    this.selectedStatus = null;
    this.queryModel.userIdentity = null;
    this.queryModel = new AgentFilter(0, 10);
    this.getList();
    op.toggle(event);
  }
}
