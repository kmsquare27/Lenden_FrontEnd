import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SETTLEMENT_CONFIGURATION_ROUTES } from './settlement-configuration.route';

const routes: Routes = [...SETTLEMENT_CONFIGURATION_ROUTES];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SettlementConfigurationRoutingModule {}
