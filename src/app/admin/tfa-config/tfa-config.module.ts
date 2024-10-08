import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';

import { TfaConfigRoutingModule } from './tfa-config-routing.module';
import { TfaConfigListComponent } from './tfa-config-list/tfa-config-list.component';
import { TfaConfigFormComponent } from './tfa-config-form/tfa-config-form.component';


@NgModule({
  declarations: [
    TfaConfigListComponent,
    TfaConfigFormComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    TfaConfigRoutingModule
  ]
})
export class TfaConfigModule { }
