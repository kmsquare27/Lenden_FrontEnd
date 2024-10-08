import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BillingIntegrationRoutingModule } from './billing-integration-routing.module';
import { BillingIntegrationListComponent } from './billing-integration-list/billing-integration-list.component';
import { BillingIntegrationFormComponent } from './billing-integration-form/billing-integration-form.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { BillingIntegrationFilterComponent } from './billing-integration-filter/billing-integration-filter.component';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [
    BillingIntegrationListComponent,
    BillingIntegrationFormComponent,
    BillingIntegrationFilterComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    BillingIntegrationRoutingModule,
    SharedModule,
  ],
})
export class BillingIntegrationModule {}
