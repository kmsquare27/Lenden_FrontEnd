import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';

import { CustomerGroupFormComponent } from './customer-group-form/customer-group-form.component';
import { CustomerGroupListComponent } from './customer-group-list/customer-group-list.component';
import { CustomerGroupRoutingModule } from './customer-group-routing.module';
import { SharedModule } from '../../shared/shared.module';

@NgModule({
  declarations: [CustomerGroupFormComponent, CustomerGroupListComponent],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    SharedModule,
    CustomerGroupRoutingModule,
  ],
})
export class CustomerGroupModule {}
