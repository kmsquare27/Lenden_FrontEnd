import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { FormsModule } from '@angular/forms';
import { SharedModule } from 'src/app/shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { CounterRoutingModule } from './counter-management-routing.module'
import { CounterFormComponent } from './counter-form/counter-form.component'
import { ConfirmationService } from 'primeng/api';
import { CounterManagementComponent } from './counter-management-list/counter-management.component';
import { CounterChangePasswordComponent } from './counter-change-password/counter-change-password.component';
import { CounterDetailsComponent } from './counter-details/counter-details.component';
import { PendingCounterListComponent } from './pending-counter-list/pending-counter-list.component';


@NgModule({
  declarations: [
    CounterFormComponent,
    CounterManagementComponent,
    CounterChangePasswordComponent,
    CounterDetailsComponent,
    PendingCounterListComponent,
  ],
  imports: [
    CommonModule,
    CounterRoutingModule,
    UIComponentModule,
    FormsModule,
    SharedModule,
    ReactiveFormsModule
  ],
  providers: [ConfirmationService, TempRequestService]
})
export class CounterModule { }
