import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CAMPAIGN_ROUTES } from './campaign.route';


const routes: Routes | any = [
  ...CAMPAIGN_ROUTES
];

@NgModule({
  declarations: [],
  imports: [
    RouterModule.forChild(routes)
  ],
  exports: [RouterModule]
})
export class CampaignRoutingModule { }
