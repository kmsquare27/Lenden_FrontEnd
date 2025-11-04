import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DynamicDialogModule } from 'primeng/dynamicdialog';
import { DialogService } from 'primeng/dynamicdialog';
import { SanctionScreeningConfigRoutingModule } from './sanction-screening-config-routing.module';
import { SanctionScreeningConfigListComponent } from './sanction-screening-config-list/sanction-screening-config-list.component';
import { SanctionScreeningConfigFormComponent } from './sanction-screening-config-form/sanction-screening-config-form.component';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { SharedModule } from 'src/app/shared/shared.module';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextareaModule } from 'primeng/inputtextarea';

@NgModule({
  declarations: [SanctionScreeningConfigListComponent, SanctionScreeningConfigFormComponent],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    DynamicDialogModule,
    UIComponentModule,
    SharedModule,
    InputNumberModule,
    InputTextareaModule,
    SanctionScreeningConfigRoutingModule,
  ],
  providers: [DialogService],
})
export class SanctionScreeningConfigModule {}
