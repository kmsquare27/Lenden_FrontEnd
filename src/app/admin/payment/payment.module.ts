import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
// import { BillerCategoryListComponent } from './biller-category-list/biller-category-list.component';
// import { BillerCategoryFormComponent } from './biller-category-form/biller-category-form.component';
// import { BillerCategoryDetailsComponent } from './biller-category-details/biller-category-details.component';
import { PaymentListComponent } from './payment-list/payment-list.component';
import { PaymentFormComponent } from './payment-form/payment-form.component';
import { PaymentDetailsComponent } from './payment-details/payment-details.component';
import { RouterModule } from '@angular/router';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PaymentRoutingModule } from './payment-routing.module';
import { AccordionModule } from 'primeng/accordion';


@NgModule({
  declarations: [
    // BillerCategoryListComponent,
    // BillerCategoryFormComponent,
    // BillerCategoryDetailsComponent,
    PaymentListComponent,
    PaymentFormComponent,
    PaymentDetailsComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    AccordionModule,
    PaymentRoutingModule,
  ]
})
export class PaymentModule { }
