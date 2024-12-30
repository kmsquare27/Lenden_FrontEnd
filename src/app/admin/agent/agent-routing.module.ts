import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AgentRegistrationComponent } from './agent-registration/agent-registration.component';

const routes: Routes = [
  { path: 'registration', component: AgentRegistrationComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AgentRoutingModule {}
