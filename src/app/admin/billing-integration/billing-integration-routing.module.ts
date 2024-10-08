import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BILLING_INTEGRATION_ROUTES } from './billing-integration.route';

const routes: Routes = [
  ...BILLING_INTEGRATION_ROUTES
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BillingIntegrationRoutingModule { }
