import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AUTO_PAY_POLICY_ROUTES } from './auto-pay-policy.route';

const routes: Routes = [
  ...AUTO_PAY_POLICY_ROUTES
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AutoPayPolicyRoutingModule { }
