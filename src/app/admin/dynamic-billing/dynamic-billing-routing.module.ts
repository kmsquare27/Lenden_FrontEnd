import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DYNAMIC_BILLING_ROUTES } from './dynamic-billing.route';

const routes: Routes = [
  ...DYNAMIC_BILLING_ROUTES
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DynamicBillingRoutingModule { }
