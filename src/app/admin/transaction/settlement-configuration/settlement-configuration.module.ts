import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TagModule } from 'primeng/tag';
import { TableModule } from 'primeng/table';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { TooltipModule } from 'primeng/tooltip';
// import { AlertService } from 'src/app/shared/services/alert.service';
import { SharedModule } from 'src/app/shared/shared.module';
import { SettlementComponentFormComponent } from './settlement-component-form/settlement-component-form.component';
import { SettlementConfigurationListComponent } from './settlement-configuration-list/settlement-configuration-list.component';
import { SettlementConfigurationRoutingModule } from './settlement-configuration-routing.module';
import { UIComponentModule } from '../../../uicomponent/uicomponent.module';
import { SettlementConfigRateCardDetailsComponent } from './settlement-config-rate-card-details/settlement-config-rate-card-details.component';

@NgModule({
  declarations: [
    SettlementConfigurationListComponent,
    SettlementComponentFormComponent,
    SettlementConfigRateCardDetailsComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    SettlementConfigurationRoutingModule,
    TagModule,
    TableModule,
    OverlayPanelModule,
    ButtonModule,
    RippleModule,
    TooltipModule,
    UIComponentModule,
  ],
})
export class SettlementConfigurationModule {}
