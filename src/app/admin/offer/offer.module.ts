import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { OfferRoutingModule } from './offer-routing.module';
import { OfferListComponent } from './offer-list/offer-list.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { OfferDetailsComponent } from './offer-details/offer-details.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { OfferFormComponent } from './offer-form/offer-form.component';


@NgModule({
  declarations: [
    OfferListComponent,
    OfferDetailsComponent,
    OfferFormComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    SharedModule,
    OfferRoutingModule
  ]
})
export class OfferModule { }
