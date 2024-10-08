import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
// import { BillerCategoryListComponent } from './biller-category-list/biller-category-list.component';
// import { BillerCategoryFormComponent } from './biller-category-form/biller-category-form.component';
import { PaymentListComponent } from './payment-list/payment-list.component';
import { PaymentDetailsComponent } from './payment-details/payment-details.component';
import { PaymentFormComponent } from './payment-form/payment-form.component';
// import { BillerDetailsComponent } from './biller-details/biller-details.component';


const routes: Routes = [
//   { path: 'category-list', component: BillerCategoryListComponent },
//   { path: 'category-create', component: BillerCategoryFormComponent },
//   { path: 'category-edit/:id', component: BillerCategoryFormComponent },
  { path: 'payment-details/:billerCode', component: PaymentDetailsComponent },
  { path: 'payment-list', component: PaymentListComponent },
  { path: 'payment-create', component: PaymentFormComponent },
  { path: 'payment-edit/:billerCode', component: PaymentFormComponent },
//   { path: 'biller-details/:id', component: BillerDetailsComponent },
  { path: '', redirectTo: 'category-list', pathMatch: 'full' }
]

@NgModule({
  declarations: [],
  imports: [
    RouterModule.forChild(routes)
  ],
  exports:[RouterModule]
})
export class PaymentRoutingModule { }
