import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TagModule } from 'primeng/tag';
import { AlertService } from 'src/app/shared/services/alert.service';
import { SharedModule } from 'src/app/shared/shared.module';

import { CommisionConfigRoutingModule } from './commision-config-routing.module';
import { CommissionConfigFormComponent } from './commission-config-form/commission-config-form.component';
import { CommissionConfigListComponent } from './commission-config-list/commission-config-list.component';

@NgModule({
  declarations: [CommissionConfigListComponent, CommissionConfigFormComponent],
  imports: [CommonModule, FormsModule, ReactiveFormsModule, CommisionConfigRoutingModule, TagModule, SharedModule],
  providers: [AlertService],
})
export class CommisionConfigModule {}
