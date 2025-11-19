import { NgModule } from '@angular/core';
import { AutoPayPolicyRoutingModule } from './auto-pay-policy-routing.module';
import { AutoPayPolicyListComponent } from './auto-pay-policy-list/auto-pay-policy-list.component';
import { AutoPayPolicyFormComponent } from './auto-pay-policy-form/auto-pay-policy-form.component';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { ConfirmationService } from 'primeng/api';
import { AutoPayPolicyFilterComponent } from './auto-pay-policy-filter/auto-pay-policy-filter.component';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [
    AutoPayPolicyListComponent,
    AutoPayPolicyFormComponent,
    AutoPayPolicyFilterComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    AutoPayPolicyRoutingModule,
    SharedModule,
  ],
  providers: [ConfirmationService],
})
export class AutoPayPolicyModule {}
