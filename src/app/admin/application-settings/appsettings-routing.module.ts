import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { AppsettingsListComponent } from './appsettings-list/appsettings-list.component';
import { AppsettingsFormComponent } from './appsettings-form/appsettings-form.component';
import { SettingsDetailsComponent } from './settings-details/settings-details.component';
import { AppsettingsHomeComponent } from './appsettings-home/appsettings-home.component';

const routes: Routes | any = [
  {
    path: '',
    component: AppsettingsHomeComponent,
    data: { breadcrumb: 'App Settings' },
  },
  {
    path: 'list',
    queryParams: { service: ':serviceType' },
    component: AppsettingsListComponent,
  },
  {
    path: 'create',
    queryParams: { service: ':serviceType' },
    component: AppsettingsFormComponent,
  },
  {
    path: 'edit/:id',
    queryParams: { service: ':serviceType' },
    component: AppsettingsFormComponent,
  },
  {
    path: 'details/:id',
    queryParams: { service: ':serviceType' },
    component: SettingsDetailsComponent,
  },
];
@NgModule({
  declarations: [],
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AppsettingsRoutingModule {}
