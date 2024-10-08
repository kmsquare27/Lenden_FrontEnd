import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {MERCHANT_REGISTRATION_ROUTES} from "./merchant-registration.route";


const routes: Routes = [
  ...MERCHANT_REGISTRATION_ROUTES
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MerchantRegistrationRoutingModule {
}
