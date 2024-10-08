import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { MerchantTransactionLimitConfigDetailsComponent } from './merchant-transaction-limit-config-details/merchant-transaction-limit-config-details.component';
import { MerchantTransactionLimitConfigFormComponent } from './merchant-transaction-limit-config-form/merchant-transaction-limit-config-form.component';
import { MerchantTransactionLimitConfigComponent } from './merchant-transaction-limit-config.component';


const routes: Routes = [
  { path: '', component: MerchantTransactionLimitConfigComponent },
  { path: 'create', component: MerchantTransactionLimitConfigFormComponent },
  { path: 'edit/:id', component: MerchantTransactionLimitConfigFormComponent },
  { path: 'details/:id', component: MerchantTransactionLimitConfigDetailsComponent },
]


@NgModule({
  declarations: [],
  imports: [
    RouterModule.forChild(routes)
  ],
  exports: [RouterModule]
})
export class MerchantTransactionLimitConfigRoutingModule { }
