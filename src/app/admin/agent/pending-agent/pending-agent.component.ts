import { Component } from '@angular/core';
import { AGENT_LIST_CONFIGS } from '../agent.model';

@Component({
    selector: 'app-pending-agent',
    template: '<app-agent-list-base [config]="config"></app-agent-list-base>',
    standalone: false
})
export class PendingAgentComponent {
  config = AGENT_LIST_CONFIGS['pending'];
}
