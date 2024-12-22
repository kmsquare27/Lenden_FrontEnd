import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { COMMISION_CONFIG_ROUTES } from './commision-config.route';

const routes: Routes = [
  ...COMMISION_CONFIG_ROUTES
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CommisionConfigRoutingModule { }
