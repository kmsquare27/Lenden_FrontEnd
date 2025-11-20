import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { AGENT_LIST_CONFIGS } from '../agent.model';
import { AgentListBaseComponent } from '../shared/agent-list-base/agent-list-base.component';
import { AgentListBaseService } from '../shared/agent-list-base/agent-list-base.service';

@Component({
  selector: 'app-approved-agent',
  templateUrl: '../shared/agent-list-base/agent-list-base.component.html',
  styleUrls: ['../shared/agent-list-base/agent-list-base.component.scss'],
  standalone: false,
})
export class ApprovedAgentComponent extends AgentListBaseComponent {
  constructor(
    protected override agentListService: AgentListBaseService,
    protected override alertService: AlertService,
    protected override commonService: CommonService,
    public override router: Router
  ) {
    super(agentListService, alertService, commonService, router);
    this.config = AGENT_LIST_CONFIGS['approved'];
  }
}
