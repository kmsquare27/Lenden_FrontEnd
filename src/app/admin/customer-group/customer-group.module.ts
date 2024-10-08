import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CustomerGroupRoutingModule } from './customer-group-routing.module';
import { CustomerGroupFormComponent } from './customer-group-form/customer-group-form.component';
import { CustomerGroupListComponent } from './customer-group-list/customer-group-list.component';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';


@NgModule({
  declarations: [
    CustomerGroupFormComponent,
    CustomerGroupListComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    CustomerGroupRoutingModule
  ]
})
export class CustomerGroupModule { }
