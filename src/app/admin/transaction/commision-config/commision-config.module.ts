import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TagModule } from 'primeng/tag';
import { AlertService } from 'src/app/shared/services/alert.service';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { CommisionConfigRoutingModule } from './commision-config-routing.module';
import { CommissionConfigFormComponent } from './commission-config-form/commission-config-form.component';
import { CommissionConfigListComponent } from './commission-config-list/commission-config-list.component';

@NgModule({
  declarations: [CommissionConfigListComponent, CommissionConfigFormComponent],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    CommisionConfigRoutingModule,
    TagModule,
  ],
  providers: [AlertService],
})
export class CommisionConfigModule {}
