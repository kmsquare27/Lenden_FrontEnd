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
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ConfigSetupRoutingModule {}
