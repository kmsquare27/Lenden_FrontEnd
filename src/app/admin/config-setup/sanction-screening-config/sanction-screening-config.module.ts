import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DynamicDialogModule, DialogService } from 'primeng/dynamicdialog';
import { InputNumberModule } from 'primeng/inputnumber';
import { SharedModule } from 'src/app/shared/shared.module';

import { SanctionScreeningConfigFormComponent } from './sanction-screening-config-form/sanction-screening-config-form.component';
import { SanctionScreeningConfigListComponent } from './sanction-screening-config-list/sanction-screening-config-list.component';
import { SanctionScreeningConfigRoutingModule } from './sanction-screening-config-routing.module';

@NgModule({
  declarations: [SanctionScreeningConfigListComponent, SanctionScreeningConfigFormComponent],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    DynamicDialogModule,
    SharedModule,
    InputNumberModule,
    SanctionScreeningConfigRoutingModule,
  ],
  providers: [DialogService],
})
export class SanctionScreeningConfigModule {}
