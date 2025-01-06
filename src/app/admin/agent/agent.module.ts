import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';

import { ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TableModule } from 'primeng/table';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { AgentListComponent } from './agent-list/agent-list.component';
import { AgentRegistrationComponent } from './agent-registration/agent-registration.component';
import { AgentRoutingModule } from './agent-routing.module';

@NgModule({
  declarations: [AgentListComponent],
  imports: [
    CommonModule,
    AgentRoutingModule,
    AgentRegistrationComponent,
    TableModule,
    UIComponentModule,
    ConfirmDialogModule,
  ],
  providers: [ConfirmationService],
})
export class AgentModule {}
