import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

// PrimeNG imports
import { ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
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
import { CalendarModule } from 'primeng/calendar';
import { AgentEditDialogComponent } from './agent-details/agent-edit-dialog/agent-edit-dialog.component';
import { PendingAgentComponent } from './pending-agent/pending-agent.component';
import { AgentListBaseComponent } from './shared/agent-list-base/agent-list-base.component';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [
    AgentDetailsComponent,
    AgentListBaseComponent,
    AllAgentComponent,
    PendingAgentComponent,
    // ApprovedAgentComponent,
    AgentEditDialogComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    SharedModule,
    ReactiveFormsModule,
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
    DropdownModule,
  ],
  providers: [ConfirmationService, DialogService],
})
export class AgentModule {}
