import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AgentRoutingModule } from './agent-routing.module';
import { AgentRegistrationComponent } from './agent-registration/agent-registration.component';

@NgModule({
  declarations: [],
  imports: [CommonModule, AgentRoutingModule, AgentRegistrationComponent],
})
export class AgentModule {}
