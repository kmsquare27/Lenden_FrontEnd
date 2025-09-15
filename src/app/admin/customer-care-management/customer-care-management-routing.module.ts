import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CustomerCareManagementRoutes } from './customer-care-management.routes';
import { CustomerCareManagementComponent } from './customer-care-management.component';

@NgModule({
  imports: [CommonModule, RouterModule.forChild(CustomerCareManagementRoutes)],
  exports: [RouterModule],
})
export class CustomerCareManagementRoutingModule {}
