import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DsrRoutingModule } from './dsr-routing.module';
import { DSRRegistrationComponent } from './dsr-registration/dsr-registration.component';

@NgModule({
  declarations: [],
  imports: [CommonModule, DsrRoutingModule, DSRRegistrationComponent],
})
export class DsrModule {}
