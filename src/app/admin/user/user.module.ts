import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserManagementComponent } from './user-management.component';
import { UserRoutingModule } from './user-routing.module';
import { UserFormComponent } from './user-form/user-form.component';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UserDetailsComponent } from './user-details/user-details.component';
import { UserRoleFormComponent } from './user-role-form/user-role-form.component';
import { ConfirmationService } from 'primeng/api';
import { SharedModule } from 'src/app/shared/shared.module';
import { DevicelistComponent } from './devicelist/devicelist.component';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { FileUploadModule } from 'primeng/fileupload';
import { CustomerActivityLogComponent } from '../customer/customer-activity-log/customer-activity-log.component';
import { DialogModule } from 'primeng/dialog';

@NgModule({
  declarations: [
    UserManagementComponent,
    UserFormComponent,
    UserDetailsComponent,
    UserRoleFormComponent,
    DevicelistComponent,
    CustomerActivityLogComponent
  ],
  imports: [
    CommonModule,
    UserRoutingModule,
    UIComponentModule,
    ReactiveFormsModule,
    FormsModule,
    SharedModule,
    InputTextareaModule,
    FileUploadModule,
    DialogModule,
  ],
  providers: [ConfirmationService],
})
export class UserModule {}
