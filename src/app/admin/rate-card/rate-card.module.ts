import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { RateCardRoutingModule } from './rate-card-routing.module';
import { RateCardListComponent } from './rate-card-list/rate-card-list.component';
import { RateCardFormComponent } from './rate-card-form/rate-card-form.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { AccordionModule } from 'primeng/accordion';


@NgModule({
  declarations: [
    RateCardListComponent,
    RateCardFormComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    RateCardRoutingModule,
    AccordionModule,
  ]
})
export class RateCardModule { }
