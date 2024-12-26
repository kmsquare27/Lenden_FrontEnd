import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DistributorRoutingModule } from './distributor-routing.module';
import { DistributorRegistrationComponent } from './distributor-registration/distributor-registration.component';

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    DistributorRoutingModule,
    DistributorRegistrationComponent,
  ],
})
export class DistributorModule {}
