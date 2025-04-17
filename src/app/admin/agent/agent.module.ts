import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';

// PrimeNG imports
import { ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { DialogService, DynamicDialogModule } from 'primeng/dynamicdialog';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { TableModule } from 'primeng/table';

// App imports
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { AgentDetailsComponent } from './agent-details/agent-details.component';
import { AgentRegistrationComponent } from './agent-registration/agent-registration.component';
import { AgentRoutingModule } from './agent-routing.module';
import { AllAgentComponent } from './all-agent/all-agent.component';
// import { ApprovedAgentComponent } from './approved-agent/approved-agent.component';
// import { PendingAgentComponent } from './pending-agent/pending-agent.component';
import { AgentListBaseComponent } from './shared/agent-list-base/agent-list-base.component';
import { CalendarModule } from 'primeng/calendar';

@NgModule({
  declarations: [
    AgentDetailsComponent,
    AgentListBaseComponent,
    AllAgentComponent,
    // PendingAgentComponent,
    // ApprovedAgentComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    AgentRoutingModule,
    AgentRegistrationComponent,
    // PrimeNG modules
    ConfirmDialogModule,
    DialogModule,
    DynamicDialogModule,
    InputTextareaModule,
    TableModule,
    UIComponentModule,
    CalendarModule,
  ],
  providers: [ConfirmationService, DialogService],
})
export class AgentModule {}
