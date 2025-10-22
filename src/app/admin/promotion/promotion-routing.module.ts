import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { PromotionListComponent } from './promotion-list/promotion-list.component';
import { BannerFormComponent } from './banner-form/banner-form.component';
import { BannerDetailsComponent } from './banner-details/banner-details.component';

const routes: Routes = [
  {
    path: '',
    component: PromotionListComponent,
    data: { breadcrumb: 'Promotional Banner' },
  },
  { path: 'create', component: BannerFormComponent },
  { path: 'edit/:id', component: BannerFormComponent },
  { path: 'details/:id', component: BannerDetailsComponent },
];

@NgModule({
  declarations: [],
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PromotionRoutingModule {}
