import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { OFFER_ROUTES } from './offer.route';

const routes: Routes = [
  ...OFFER_ROUTES
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class OfferRoutingModule { }
