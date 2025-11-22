import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AllEkycComponent } from './all-ekyc/all-ekyc.component';
import { ScoreConfigComponent } from './score-config/score-config.component';
import { ScoreListComponent } from './score-list/score-list.component';


const routes: Routes = [
  {
    path: 'all-ekyc',
    component: AllEkycComponent,
    data: { breadcrumb: 'All Ekyc list' },
  },
  {
    path: 'score-config',
    component: ScoreConfigComponent,
  },
  {
    path: 'score-list',
    component: ScoreListComponent,
    data: { breadcrumb: 'Score Config' },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class EkycRoutingModule {}
