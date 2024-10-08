import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BillerCategoryListComponent } from './biller-category-list/biller-category-list.component';
import { BillerCategoryFormComponent } from './biller-category-form/biller-category-form.component';
import { BillerCategoryDetailsComponent } from './biller-category-details/biller-category-details.component';
import { BillerListComponent } from './biller-list/biller-list.component';
import { BillerFormComponent } from './biller-form/biller-form.component';
import { BillerDetailsComponent } from './biller-details/biller-details.component';
import { RouterModule } from '@angular/router';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BillingRoutingModule } from './billing-routing.module';
import { AccordionModule } from 'primeng/accordion';


@NgModule({
  declarations: [
    BillerCategoryListComponent,
    BillerCategoryFormComponent,
    BillerCategoryDetailsComponent,
    BillerListComponent,
    BillerFormComponent,
    BillerDetailsComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    AccordionModule,
    BillingRoutingModule,
  ]
})
export class BillingManagementModule { }
