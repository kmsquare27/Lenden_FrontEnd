import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { FormsModule } from '@angular/forms';
import { SharedModule } from 'src/app/shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { CogRoutingModule } from './cog-routing.module';
import { CogListComponent } from './cog-list/cog-list.component';
import { CogConfigDetailsComponent } from './cog-config-details/cog-config-details.component';
import { CogProcessHistoryComponent } from './cog-process-history/cog-process-history.component';
import { CogScheduleServiceComponent } from './cog-schedule-service/cog-schedule-service.component';
import { CogScheduleFormComponent } from './cog-schedule-service/cog-schedule-form/cog-schedule-form.component';
import { CogConfigComponent } from './cog-config/cog-config.component';
import { CogConfigFormComponent } from './cog-config-form/cog-config-form.component';
import { ConfirmationService } from 'primeng/api';


@NgModule({
  declarations: [
    CogListComponent,
    CogConfigComponent,
    CogConfigDetailsComponent,
    CogProcessHistoryComponent,
    CogScheduleServiceComponent,
    CogScheduleFormComponent,
    CogConfigFormComponent,
  ],
  imports: [
    CommonModule,
    CogRoutingModule,
    UIComponentModule,
    FormsModule,
    SharedModule,
    ReactiveFormsModule
  ],
  providers: [ConfirmationService, TempRequestService]
})
export class CogModule { }
