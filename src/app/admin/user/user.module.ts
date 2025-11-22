import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ConfirmationDialogService } from 'src/app/shared/services/confirmation-dialog.service';
import { SharedModule } from 'src/app/shared/shared.module';

import { DevicelistComponent } from './devicelist/devicelist.component';
import { UserDetailsComponent } from './user-details/user-details.component';
import { UserFormComponent } from './user-form/user-form.component';
import { UserManagementComponent } from './user-management.component';
import { UserRoleFormComponent } from './user-role-form/user-role-form.component';
import { UserRoutingModule } from './user-routing.module';
import { CustomerActivityLogComponent } from '../customer/customer-activity-log/customer-activity-log.component';

@NgModule({
  declarations: [
    UserManagementComponent,
    UserFormComponent,
    UserDetailsComponent,
    UserRoleFormComponent,
    DevicelistComponent,
    CustomerActivityLogComponent,
  ],
  imports: [CommonModule, UserRoutingModule, ReactiveFormsModule, FormsModule, SharedModule],
  providers: [ConfirmationDialogService],
})
export class UserModule {}
