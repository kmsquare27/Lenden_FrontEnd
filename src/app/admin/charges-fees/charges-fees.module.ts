import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChargeConfigurationComponent } from './charge-configuration/charge-configuration.component';
import { ChargeConfigFormComponent } from './charge-config-form/charge-config-form.component';
import { ChargeConfigDetailsComponent } from './charge-config-details/charge-config-details.component';
import { ChargesRoutingModule } from './charges-routing.module';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';



@NgModule({
  declarations: [
    ChargeConfigurationComponent,
    ChargeConfigFormComponent,
    ChargeConfigDetailsComponent
  ],
  imports: [
    CommonModule,
    ChargesRoutingModule,
    UIComponentModule,
    ReactiveFormsModule,
    FormsModule
  ]
})
export class ChargesFeesModule { }
