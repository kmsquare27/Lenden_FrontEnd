import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
// import { DialogService } from 'primeng/dynamicdialog';
import { SharedModule } from 'src/app/shared/shared.module';

import { LimitConfigDetailsComponent } from './limit-config-details/limit-config-details.component';
import { LimitConfigFormComponent } from './limit-config-form/limit-config-form.component';
import { LimitConfigRoutingModule } from './limit-config-routing.module';
import { LimitConfigComponent } from './limit-config.component';

@NgModule({
  declarations: [LimitConfigComponent, LimitConfigFormComponent, LimitConfigDetailsComponent],
  imports: [CommonModule, LimitConfigRoutingModule, ReactiveFormsModule, FormsModule, SharedModule],
})
export class LimitConfigurationModule {}
