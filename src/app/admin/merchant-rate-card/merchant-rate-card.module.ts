import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MerchantRateCardRoutingModule } from './merchant-rate-card-routing.module';
import { MerchantRateCardListComponent } from './merchant-rate-card-list/merchant-rate-card-list.component';
import { MerchantRateCardFormComponent } from './merchant-rate-card-form/merchant-rate-card-form.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { AccordionModule } from 'primeng/accordion';


@NgModule({
  declarations: [
    MerchantRateCardListComponent,
    MerchantRateCardFormComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    MerchantRateCardRoutingModule,
    AccordionModule,
  ]
})
export class MerchantRateCardModule { }
