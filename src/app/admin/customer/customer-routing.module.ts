import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CUSTOMER_RESET_PIN_ROUTES, CUSTOMER_ROUTES } from './customer.route';

const routes: Routes | any = [
  ...CUSTOMER_ROUTES
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CustomerRoutingModule { }
