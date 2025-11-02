import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LimitConfigComponent } from './limit-config.component';
import { LimitConfigFormComponent } from './limit-config-form/limit-config-form.component';
import { LimitConfigDetailsComponent } from './limit-config-details/limit-config-details.component';
import { LimitConfigRoutingModule } from './limit-config-routing.module';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from 'src/app/shared/shared.module';



@NgModule({
  declarations: [
    LimitConfigComponent,
    LimitConfigFormComponent,
    LimitConfigDetailsComponent
  ],
  imports: [
    CommonModule,
    LimitConfigRoutingModule,
    UIComponentModule,
    ReactiveFormsModule,
    FormsModule,
    SharedModule
  ],
  providers: [DialogService]
})
export class LimitConfigurationModule { }
