import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AccountRoutingModule } from './account-routing.module';
import { UserProfileComponent } from './user-profile/user-profile.component';
import { UserChangePassswordComponent } from './user-change-passsword/user-change-passsword.component';
import { ReactiveFormsModule } from '@angular/forms';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';


@NgModule({
  declarations: [
    UserProfileComponent,
    UserChangePassswordComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    UIComponentModule,
    AccountRoutingModule
  ]
})
export class AccountModule { }
