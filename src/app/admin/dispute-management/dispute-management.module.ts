import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { SharedModule } from 'src/app/shared/shared.module';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';

import { ComplainformComponent } from './complainform/complainform.component';
import { DisputeDetailsComponent } from './dispute-details/dispute-details.component';
import { DisputeManagementRoutingModule } from './dispute-management-routing.module';
import { DisputeListComponent } from './disputelist/disputelist.component';

@NgModule({
  declarations: [DisputeDetailsComponent, ComplainformComponent, DisputeListComponent],
  imports: [
    CommonModule,
    DisputeManagementRoutingModule,
    UIComponentModule,
    ReactiveFormsModule,
    FormsModule,
    InputTextModule,
    SharedModule,
  ],
})
export class DisputeManagementModule {}
