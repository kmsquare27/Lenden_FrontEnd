import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ConfirmationDialogService } from 'src/app/shared/services/confirmation-dialog.service';
import { SharedModule } from 'src/app/shared/shared.module';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';

import { DevicelistComponent } from './devicelist/devicelist.component';
import { UserDetailsComponent } from './user-details/user-details.component';
import { UserFormComponent } from './user-form/user-form.component';
import { UserManagementComponent } from './user-management.component';
import { UserRoleFormComponent } from './user-role-form/user-role-form.component';
import { UserRoutingModule } from './user-routing.module';

@NgModule({
  declarations: [
    UserManagementComponent,
    UserFormComponent,
    UserDetailsComponent,
    UserRoleFormComponent,
    DevicelistComponent,
  ],
  imports: [CommonModule, UserRoutingModule, UIComponentModule, ReactiveFormsModule, FormsModule, SharedModule],
  providers: [ConfirmationDialogService],
})
export class UserModule {}
