import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DataSetupComponent } from './data-setup/data-setup.component';

const routes: Routes = [
  {
    path: '',
    component: DataSetupComponent,
    data: { breadcrumb: 'Data Setup' },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ConfigSetupRoutingModule {}
