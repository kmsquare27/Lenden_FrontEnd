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
import { AgentListComponent } from './agent-list/agent-list.component';
import { AgentRegistrationComponent } from './agent-registration/agent-registration.component';
import { AgentRoutingModule } from './agent-routing.module';
import { AgentDetailsComponent } from './agent-details/agent-details.component';

@NgModule({
  declarations: [AgentListComponent, AgentDetailsComponent],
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
  ],
  providers: [ConfirmationService, DialogService],
})
export class AgentModule {}
