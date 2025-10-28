import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TransactionFeatureMappingListComponent } from './transaction-feature-mapping-list/transaction-feature-mapping-list.component';
import { CreateMappingComponent } from './create-mapping/create-mapping.component';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'list',
    pathMatch: 'full',
  },
  {
    path: 'list',
    component: TransactionFeatureMappingListComponent,
    data: {
      breadcrumb: 'Transaction Feature Mapping LIst',
      breadcrumbParent: 'Transaction Configuration',
    },
  },
  {
    path: 'create',
    component: CreateMappingComponent,
  },
  {
    path: 'edit/:id',
    component: CreateMappingComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TransactionFeatureMappingRoutingModule {}
