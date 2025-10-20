import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { SharedModule } from 'src/app/shared/shared.module';
import { ConfigSetupRoutingModule } from './config-setup-routing.module';
import { ConfigSetupHomeComponent } from './config-setup-home/config-setup-home.component';

@NgModule({
  declarations: [ConfigSetupHomeComponent],
  imports: [
    CommonModule,
    RouterModule,
    UIComponentModule,
    SharedModule,
    ConfigSetupRoutingModule,
  ],
})
export class ConfigSetupModule {}
