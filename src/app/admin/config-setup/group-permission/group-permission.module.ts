import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DynamicDialogModule } from 'primeng/dynamicdialog';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TableModule } from 'primeng/table';
import { DropdownModule } from 'primeng/dropdown';
import { CheckboxModule } from 'primeng/checkbox';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { InputTextModule } from 'primeng/inputtext';
import { SkeletonModule } from 'primeng/skeleton';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { RippleModule } from 'primeng/ripple';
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
    TableModule,
    DropdownModule,
    CheckboxModule,
    ButtonModule,
    TooltipModule,
    InputTextModule,
    SkeletonModule,
    OverlayPanelModule,
    RippleModule,
    UIComponentModule,
    SharedModule,
    GroupPermissionRoutingModule,
  ],
  providers: [DialogService, ConfirmationService],
})
export class GroupPermissionModule {}
