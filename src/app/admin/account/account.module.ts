import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';

import { ReactiveFormsModule } from '@angular/forms';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { AccountRoutingModule } from './account-routing.module';
import { UserChangePassswordComponent } from './user-change-passsword/user-change-passsword.component';
import { UserProfileComponent } from './user-profile/user-profile.component';
import { AvatarModule } from 'primeng/avatar';

@NgModule({
  declarations: [UserProfileComponent, UserChangePassswordComponent],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    UIComponentModule,
    AccountRoutingModule,
    AvatarModule,
  ],
})
export class AccountModule {}
