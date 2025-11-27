import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { SharedModule } from 'src/app/shared/shared.module';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';

import { PasswordPolicyComponent } from './password-policy/password-policy.component';
import { PasswordPolicyListComponent } from './password-policy-list/password-policy-list.component';
import { PasswordRestrictionComponent } from './password-restriction/password-restriction.component';
import { PasswordRoutingModule } from './password-routing.module';
import { RestrictedPasswordListComponent } from './restricted-password-list/restricted-password-list.component';

@NgModule({
  declarations: [
    PasswordPolicyComponent,
    PasswordRestrictionComponent,
    RestrictedPasswordListComponent,
    PasswordPolicyListComponent,
  ],
  imports: [
    CommonModule,
    PasswordRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    DialogModule,
    SharedModule,
  ],
})
export class PasswordModule {}
