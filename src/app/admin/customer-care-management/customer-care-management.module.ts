import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CustomerCareManagementRoutingModule } from './customer-care-management-routing.module';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { CustomerCareManagementComponent } from './customer-care-management.component';
import { MenuModule } from 'primeng/menu';
import { ButtonModule } from 'primeng/button';

@NgModule({
   declarations: [CustomerCareManagementComponent],

  imports: [
    CommonModule,
    CustomerCareManagementRoutingModule,
    InputTextModule,
    DropdownModule,
    MenuModule,
    ButtonModule
  ]
})
export class CustomerCareManagementModule { }
