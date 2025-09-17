import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CalendarModule } from 'primeng/calendar';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { CustomerCareManagementRoutingModule } from './customer-care-management-routing.module';
import { CustomerCareManagementComponent } from './customer-care-management.component';
import { UserListComponent } from './user-list/user-list.component';
import { UserDetailsComponent } from './user-details/user-details.component';
import { KeyFilterModule } from 'primeng/keyfilter';

@NgModule({
   declarations: [CustomerCareManagementComponent, UserListComponent, UserDetailsComponent],
  imports: [
    CommonModule,
    FormsModule,
    CustomerCareManagementRoutingModule,
    CalendarModule,
    UIComponentModule,
    KeyFilterModule
  ]
})
export class CustomerCareManagementModule { }
