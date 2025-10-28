import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TopupHeadtitleListComponent } from './topup-headtitle-list/topup-headtitle-list.component';
import { TopupHeadtitleFormComponent } from './topup-headtitle-form/topup-headtitle-form.component';

const routes: Routes = [
  {
    path: 'all',
    component: TopupHeadtitleListComponent,
    data: { breadcrumb: 'Bundle Configuration' },
  },
  // {
  //   path: ':operatorType',
  //   component: TopupHeadtitleListComponent
  // },
  {
    path: 'create',
    component: TopupHeadtitleFormComponent,
  },
  {
    path: ':operatorType/edit/:id',
    component: TopupHeadtitleFormComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TopupHeadtitleRoutingModule {}
