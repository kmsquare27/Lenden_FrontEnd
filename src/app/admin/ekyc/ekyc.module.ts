import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { EkycRoutingModule } from './ekyc-routing.module';
import { AllEkycComponent } from './all-ekyc/all-ekyc.component';
import { ScoreConfigComponent } from './score-config/score-config.component';
import { ScoreListComponent } from './score-list/score-list.component';
import { ScoreConfigEditDialogComponent } from './score-config-edit-dialog/score-config-edit-dialog.component';

// PrimeNG Modules
import { TableModule } from 'primeng/table';
import { DropdownModule } from 'primeng/dropdown';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TagModule } from 'primeng/tag';
import { MessageService } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { UIComponentModule } from '../../uicomponent/uicomponent.module';
import { SharedModule } from '../../shared/shared.module';
import { InputGroupModule } from 'primeng/inputgroup';
import { InputGroupAddonModule } from 'primeng/inputgroupaddon';

@NgModule({
  declarations: [
    AllEkycComponent,
    ScoreConfigComponent,
    ScoreListComponent,
    ScoreConfigEditDialogComponent,
  ],
  imports: [
    CommonModule,
    EkycRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    TableModule,
    DropdownModule,
    ButtonModule,
    InputTextModule,
    TagModule,
    DialogModule,
    UIComponentModule,
    SharedModule,
    InputGroupModule,
    InputGroupAddonModule,
  ],
  providers: [MessageService],
})
export class EkycModule {}
