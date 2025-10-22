import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ASC } from 'src/app/config/navigation.constants';
import { UnSanctionListComponent } from './un-sanction-list/un-sanction-list.component';
import { UnSanctionFormComponent } from './un-sanction-form/un-sanction-form.component';

const routes: Routes = [
  {
    path: '',
    component: UnSanctionListComponent,
    data: {
      defaultSort: 'id,' + ASC,
      breadcrumb: 'UN Sanction',
    },
  },
  {
    path: 'create',
    component: UnSanctionFormComponent,
  },
  {
    path: 'edit/:nid',
    component: UnSanctionFormComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class UnSanctionRoutingModule {}
