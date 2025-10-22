import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConfigSetupRoutingModule } from './config-setup-routing.module';
import { DataSetupComponent } from './data-setup/data-setup.component';

@NgModule({
  declarations: [DataSetupComponent],
  imports: [CommonModule, ConfigSetupRoutingModule],
})
export class ConfigSetupModule {}
