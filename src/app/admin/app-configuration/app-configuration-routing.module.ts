import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AppConfigFormComponent } from './app-config-form/app-config-form.component';
import { AppConfigListComponent } from './app-config-list/app-config-list.component';

const routes: Routes = [
  {
    path: '',
    component: AppConfigListComponent,
    data: { breadcrumb: 'App Configuration' },
  },
  {
    path: 'create',
    component: AppConfigFormComponent,
  },
  {
    path: 'edit/:id',
    component: AppConfigFormComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AppConfigurationRoutingModule {}
