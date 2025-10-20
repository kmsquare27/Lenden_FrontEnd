import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RateCardListComponent } from './rate-card-list/rate-card-list.component';
import { RateCardFormComponent } from './rate-card-form/rate-card-form.component';

const routes: Routes = [
  {
    path: '',
    component: RateCardListComponent
  },
  {
    path: 'create',
    component: RateCardFormComponent
  },
  {
    path: 'edit/:id',
    component: RateCardFormComponent
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class RateCardRoutingModule { }
