import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SanctionScreeningConfigListComponent } from './sanction-screening-config-list/sanction-screening-config-list.component';

const routes: Routes = [
  {
    path: '',
    component: SanctionScreeningConfigListComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SanctionScreeningConfigRoutingModule {}
