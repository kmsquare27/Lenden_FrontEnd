import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MerchantRateCardListComponent } from './merchant-rate-card-list/merchant-rate-card-list.component';
import { MerchantRateCardFormComponent } from './merchant-rate-card-form/merchant-rate-card-form.component';

const routes: Routes = [
  {
    path: '',
    component: MerchantRateCardListComponent
  },
  {
    path: 'create',
    component: MerchantRateCardFormComponent
  },
  {
    path: 'edit/:id',
    component: MerchantRateCardFormComponent
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MerchantRateCardRoutingModule { }
