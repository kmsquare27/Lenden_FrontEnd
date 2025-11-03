import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DataSetupComponent } from './data-setup/data-setup.component';
import { ConfigSetupHomeComponent } from './config-setup-home/config-setup-home.component';

const routes: Routes = [
  {
    path: '',
    component: ConfigSetupHomeComponent,
    data: { breadcrumb: 'Config Setup' },
  },
  {
    path: 'merchant-category',
    loadChildren: () =>
      import('./category/category.module').then((m) => m.CategoryModule),
    data: { breadcrumb: 'Merchant Category' },
  },
  {
    path: 'merchant-type',
    loadChildren: () => import('./type/type.module').then((m) => m.TypeModule),
    data: { breadcrumb: 'Merchant Type' },
  },
  {
    path: 'merchant-subtype',
    loadChildren: () =>
      import('./subtype/subtype.module').then((m) => m.SubTypeModule),
    data: { breadcrumb: 'Merchant Sub Type' },
  },
  {
    path: 'group-assign',
    loadChildren: () =>
      import('./group-assign/group-assign.module').then((m) => m.GroupAssignModule),
    data: { breadcrumb: 'Group Assignment' },
  },
  {
    path: 'default-group-rule',
    loadChildren: () =>
      import('./default-group-rule/default-group-rule.module').then((m) => m.DefaultGroupRuleModule),
    data: { breadcrumb: 'Default Group Rule' },
  },
  {
    path: 'group',
    loadChildren: () =>
      import('./group/group.module').then((m) => m.GroupModule),
    data: { breadcrumb: 'Group' },
  },
  {
    path: 'group-feature-permission',
    loadChildren: () =>
      import('./group-permission/group-permission.module').then((m) => m.GroupPermissionModule),
    data: { breadcrumb: 'Group Feature Permission' },
  },
  {
    path: 'sanction-screening-config',
    loadChildren: () =>
      import('./sanction-screening-config/sanction-screening-config.module').then((m) => m.SanctionScreeningConfigModule),
    data: { breadcrumb: 'Sanction Screening Config' },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ConfigSetupRoutingModule {}
