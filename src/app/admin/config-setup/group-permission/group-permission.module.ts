import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DynamicDialogModule } from 'primeng/dynamicdialog';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogService } from 'primeng/dynamicdialog';
import { ConfirmationService } from 'primeng/api';
import { GroupPermissionRoutingModule } from './group-permission-routing.module';
import { GroupPermissionListComponent } from './group-permission-list/group-permission-list.component';
import { GroupPermissionFormComponent } from './group-permission-form/group-permission-form.component';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [GroupPermissionListComponent, GroupPermissionFormComponent],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    DynamicDialogModule,
    ConfirmDialogModule,
    UIComponentModule,
    SharedModule,
    GroupPermissionRoutingModule,
  ],
  providers: [DialogService, ConfirmationService],
})
export class GroupPermissionModule {}
