import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DynamicBillingRoutingModule } from './dynamic-billing-routing.module';
import { DynamicBillingListComponent } from './dynamic-billing-list/dynamic-billing-list.component';
import { DynamicBillingFormComponent } from './dynamic-billing-form/dynamic-billing-form.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { DynamicBillingFilterComponent } from './dynamic-billing-filter/dynamic-billing-filter.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';


@NgModule({
  declarations: [
    DynamicBillingListComponent,
    DynamicBillingFormComponent,
    DynamicBillingFilterComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    UIComponentModule,
    DynamicBillingRoutingModule
  ]
})
export class DynamicBillingModule { }
