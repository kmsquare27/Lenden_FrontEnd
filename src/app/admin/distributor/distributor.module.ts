import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DistributorRoutingModule } from './distributor-routing.module';
import { DistributorRegistrationComponent } from './distributor-registration/distributor-registration.component';
import { DistributorListComponent } from './distributor-list/distributor-list.component';

@NgModule({
  declarations: [
    DistributorListComponent
  ],
  imports: [
    CommonModule,
    DistributorRoutingModule,
    DistributorRegistrationComponent,
  ],
})
export class DistributorModule {}
