import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ConfigSetupHomeComponent } from './config-setup-home/config-setup-home.component';

const routes: Routes = [
  {
    path: '',
    component: ConfigSetupHomeComponent,
    data: { breadcrumb: 'Config Setup' },
  },
  {
    path: 'category',
    loadChildren: () =>
      import('./category/category.module').then((m) => m.CategoryModule),
    data: { breadcrumb: 'Category' },
  },
  {
    path: 'type',
    loadChildren: () => import('./type/type.module').then((m) => m.TypeModule),
    data: { breadcrumb: 'Type' },
  },
  {
    path: 'subtype',
    loadChildren: () =>
      import('./subtype/subtype.module').then((m) => m.SubTypeModule),
    data: { breadcrumb: 'Sub Type' },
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
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ConfigSetupRoutingModule {}
