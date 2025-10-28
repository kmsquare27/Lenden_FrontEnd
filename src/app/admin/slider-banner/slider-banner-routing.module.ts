import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SliderBannerListComponent } from './slider-banner-list/slider-banner-list.component';
import { SliderBannerDetailsComponent } from './slider-banner-details/slider-banner-details.component';
import { SliderBannerFormComponent } from './slider-banner-form/slider-banner-form.component';

const routes: Routes = [
  {
    path: '',
    component: SliderBannerListComponent,
    data: { breadcrumb: 'Slider Banner' },
  },
  { path: 'create', component: SliderBannerFormComponent },
  { path: 'edit/:id', component: SliderBannerFormComponent },
  { path: 'details/:id', component: SliderBannerDetailsComponent },
  //   // { path: 'history', component:TicketHistoryComponent},
  //   { path: 'partner', component:PartnerConfiguratonComponent},
  //   { path: 'partner/create', component:PartnerFormComponent},
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SliderRoutingModule {}
