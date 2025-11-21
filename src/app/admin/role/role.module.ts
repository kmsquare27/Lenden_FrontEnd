import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ConfirmationDialogService } from 'src/app/shared/services/confirmation-dialog.service';
import { SharedModule } from 'src/app/shared/shared.module';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';

import { RoleFormComponent } from './role-form/role-form.component';
import { RoleListComponent } from './role-list/role-list.component';
import { RoleRoutingModule } from './role-routing.module';

@NgModule({
  declarations: [RoleListComponent, RoleFormComponent],
  imports: [CommonModule, FormsModule, ReactiveFormsModule, UIComponentModule, RoleRoutingModule, SharedModule],
  providers: [ConfirmationDialogService],
})
export class RoleModule {}
