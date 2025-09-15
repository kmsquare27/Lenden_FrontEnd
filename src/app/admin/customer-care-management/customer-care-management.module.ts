import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CalendarModule } from 'primeng/calendar';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { CustomerCareManagementRoutingModule } from './customer-care-management-routing.module';
import { CustomerCareManagementComponent } from './customer-care-management.component';

@NgModule({
   declarations: [CustomerCareManagementComponent],
  imports: [
    CommonModule,
    FormsModule,
    CustomerCareManagementRoutingModule,
    CalendarModule,
    UIComponentModule,
  ]
})
export class CustomerCareManagementModule { }
