import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DynamicDialogModule } from 'primeng/dynamicdialog';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogService } from 'primeng/dynamicdialog';
import { ConfirmationService } from 'primeng/api';
import { DefaultGroupRuleRoutingModule } from './default-group-rule-routing.module';
import { DefaultGroupRuleListComponent } from './default-group-rule-list/default-group-rule-list.component';
import { DefaultGroupRuleFormComponent } from './default-group-rule-form/default-group-rule-form.component';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [DefaultGroupRuleListComponent, DefaultGroupRuleFormComponent],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    DynamicDialogModule,
    ConfirmDialogModule,
    UIComponentModule,
    SharedModule,
    DefaultGroupRuleRoutingModule,
  ],
  providers: [DialogService, ConfirmationService],
})
export class DefaultGroupRuleModule {}
