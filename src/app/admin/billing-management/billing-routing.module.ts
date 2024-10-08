import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { BillerCategoryListComponent } from './biller-category-list/biller-category-list.component';
import { BillerCategoryFormComponent } from './biller-category-form/biller-category-form.component';
import { BillerListComponent } from './biller-list/biller-list.component';
import { BillerCategoryDetailsComponent } from './biller-category-details/biller-category-details.component';
import { BillerFormComponent } from './biller-form/biller-form.component';
import { BillerDetailsComponent } from './biller-details/biller-details.component';


const routes: Routes = [
  { path: 'category-list', component: BillerCategoryListComponent },
  { path: 'category-create', component: BillerCategoryFormComponent },
  { path: 'category-edit/:id', component: BillerCategoryFormComponent },
  { path: 'category-details/:id', component: BillerCategoryDetailsComponent },
  { path: 'biller-list', component: BillerListComponent },
  { path: 'biller-create', component: BillerFormComponent },
  { path: 'biller-edit/:id', component: BillerFormComponent },
  { path: 'biller-details/:id', component: BillerDetailsComponent },
  { path: '', redirectTo: 'category-list', pathMatch: 'full' }
]

@NgModule({
  declarations: [],
  imports: [
    RouterModule.forChild(routes)
  ],
  exports:[RouterModule]
})
export class BillingRoutingModule { }
