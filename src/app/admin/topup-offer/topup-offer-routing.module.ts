import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TopupOfferListComponent } from './topup-offer-list/topup-offer-list.component';
import { TopupOfferFormComponent } from './topup-offer-form/topup-offer-form.component';

const routes: Routes = [
  {
    path: 'offer/operator/:operatorType',
    component: TopupOfferListComponent,
    data: { breadcrumb: null },
  },
  {
    path: 'offer/operator/:operatorType/create',
    component: TopupOfferFormComponent,
  },
  {
    path: 'offer/operator/:operatorType/edit/:id',
    component: TopupOfferFormComponent,
  },
  {
    path: '',
    children: [
      {
        path: 'offer/head-title',
        loadChildren: () =>
          import('./topup-headtitle/topup-headtitle.module').then(
            (m) => m.TopupHeadtitleModule
          ),
        data: {
          breadcrumb: 'Bundle Configuration',
          breadcrumbParent: 'Recharge Configuration',
        },
      },
      {
        path: 'operator-configuration',
        loadChildren: () =>
          import('./operator-configuration/operator-configuration.module').then(
            (m) => m.OperatorConfigurationModule
          ),
        data: {
          breadcrumb: 'Operator Configuration',
          breadcrumbParent: 'Recharge Configuration',
        },
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TopupOfferRoutingModule {}
