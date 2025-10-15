import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { OperatorConfigurationFormComponent } from './operator-configuration-form/operator-configuration-form.component';
import { OperatorConfigurationListComponent } from './operator-configuration-list/operator-configuration-list.component';
import { OperatorConfigurationRoutingModule } from './operator-configuration-routing.module';

@NgModule({
  declarations: [
    OperatorConfigurationFormComponent,
    OperatorConfigurationListComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    OperatorConfigurationRoutingModule,
  ],
})
export class OperatorConfigurationModule {}
