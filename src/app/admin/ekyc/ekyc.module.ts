import { DynamicDialogModule } from 'primeng/dynamicdialog';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { EkycRoutingModule } from './ekyc-routing.module';
import { AllEkycComponent } from './all-ekyc/all-ekyc.component';
import { ScoreConfigComponent } from './score-config/score-config.component';
import { TableModule } from 'primeng/table';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { DialogModule } from 'primeng/dialog';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from 'src/app/shared/shared.module';
import { ScoreListComponent } from './score-list/score-list.component';
import { RouterModule } from '@angular/router';
import { DropdownModule } from 'primeng/dropdown';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';

@NgModule({
  declarations: [AllEkycComponent, ScoreConfigComponent, ScoreListComponent],
  imports: [
    CommonModule,
    EkycRoutingModule,
    TableModule,
    UIComponentModule,
    ConfirmDialogModule,
    DynamicDialogModule,
    InputTextareaModule,
    DialogModule,
    FormsModule,
    SharedModule,
    ReactiveFormsModule,
    RouterModule,
    DropdownModule,
    ButtonModule,
    RippleModule
  ],
})
export class EkycModule {}
