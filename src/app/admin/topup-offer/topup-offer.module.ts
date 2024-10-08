import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { TopupOfferRoutingModule } from './topup-offer-routing.module';
import { TopupOfferListComponent } from './topup-offer-list/topup-offer-list.component';
import { TopupOfferFormComponent } from './topup-offer-form/topup-offer-form.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { SharedModule } from 'src/app/shared/shared.module';


@NgModule({
  declarations: [
    TopupOfferListComponent,
    TopupOfferFormComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    TopupOfferRoutingModule,
    SharedModule
  ]
})
export class TopupOfferModule { }
