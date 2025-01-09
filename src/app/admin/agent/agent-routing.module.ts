import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AgentListComponent } from './agent-list/agent-list.component';
import { AgentRegistrationComponent } from './agent-registration/agent-registration.component';

const routes: Routes = [
  { path: 'registration', component: AgentRegistrationComponent },
  { path: 'pending-list', component: AgentListComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AgentRoutingModule {}
