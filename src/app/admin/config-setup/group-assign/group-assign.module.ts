import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DynamicDialogModule } from 'primeng/dynamicdialog';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogService } from 'primeng/dynamicdialog';
import { ConfirmationService } from 'primeng/api';
import { GroupAssignRoutingModule } from './group-assign-routing.module';
import { GroupAssignListComponent } from './group-assign-list/group-assign-list.component';
import { GroupAssignFormComponent } from './group-assign-form/group-assign-form.component';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [GroupAssignListComponent, GroupAssignFormComponent],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    DynamicDialogModule,
    ConfirmDialogModule,
    UIComponentModule,
    SharedModule,
    GroupAssignRoutingModule,
  ],
  providers: [DialogService, ConfirmationService],
})
export class GroupAssignModule {}
