import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PasswordRoutingModule } from './password-routing.module';
import { PasswordPolicyComponent } from './password-policy/password-policy.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PasswordRestrictionComponent } from './password-restriction/password-restriction.component';
import { RestrictedPasswordListComponent } from './restricted-password-list/restricted-password-list.component';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';

import { DialogModule } from 'primeng/dialog';
import { PasswordPolicyListComponent } from './password-policy-list/password-policy-list.component';
import { SharedModule } from 'src/app/shared/shared.module';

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
