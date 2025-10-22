import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AgentRegistrationComponent } from './agent-registration/agent-registration.component';
import { AgentDetailsComponent } from './agent-details/agent-details.component';
// import { ApprovedAgentComponent } from './approved-agent/approved-agent.component';
import { PendingAgentComponent } from './pending-agent/pending-agent.component';
import { AllAgentComponent } from './all-agent/all-agent.component';

const routes: Routes = [
  {
    path: 'registration',
    component: AgentRegistrationComponent,
    data: { breadcrumb: 'Agent Onboarding' },
  },
  {
    path: 'details/:mobile/edit',
    component: AgentRegistrationComponent,
  },
  {
    path: 'details/:mobile',
    component: AgentDetailsComponent,
  },
  {
    path: 'all',
    component: AllAgentComponent,
    data: { breadcrumb: 'All Agent' },
  },
  // { path: 'approved', component: ApprovedAgentComponent },
  {
    path: 'pending',
    component: PendingAgentComponent,
    data: { breadcrumb: 'Pending Agents' },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AgentRoutingModule {}
