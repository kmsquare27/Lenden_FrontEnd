import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
// import { AlertService } from 'src/app/shared/services/alert.service';
import { SharedModule } from 'src/app/shared/shared.module';

import { SettlementComponentFormComponent } from './settlement-component-form/settlement-component-form.component';
import { SettlementConfigRateCardDetailsComponent } from './settlement-config-rate-card-details/settlement-config-rate-card-details.component';
import { SettlementConfigurationListComponent } from './settlement-configuration-list/settlement-configuration-list.component';
import { SettlementConfigurationRoutingModule } from './settlement-configuration-routing.module';

@NgModule({
  declarations: [
    SettlementConfigurationListComponent,
    SettlementComponentFormComponent,
    SettlementConfigRateCardDetailsComponent,
  ],
  imports: [CommonModule, FormsModule, ReactiveFormsModule, SharedModule, SettlementConfigurationRoutingModule],
})
export class SettlementConfigurationModule {}
