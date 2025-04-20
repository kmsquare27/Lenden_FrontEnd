import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DisputeManagementRoutingModule } from './dispute-management-routing.module';
import { DisputeListComponent } from './disputelist/disputelist.component';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { DisputeDetailsComponent } from './dispute-details/dispute-details.component';
import { ComplainformComponent } from './complainform/complainform.component';

@NgModule({
  declarations: [
    DisputeDetailsComponent,
    ComplainformComponent
  ],
  imports: [
    CommonModule,
    DisputeManagementRoutingModule,
    DisputeListComponent,
    UIComponentModule,
    ReactiveFormsModule,
    FormsModule,
    InputTextModule,
  ],
})
export class DisputeManagementModule {}
