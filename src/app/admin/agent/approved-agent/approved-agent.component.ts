import { Component } from '@angular/core';
import { AGENT_LIST_CONFIGS } from '../agent.model';

@Component({
  selector: 'app-approved-agent',
  template: '<app-agent-list-base [config]="config"></app-agent-list-base>',
})
export class ApprovedAgentComponent {
  config = AGENT_LIST_CONFIGS['approved'];
}
