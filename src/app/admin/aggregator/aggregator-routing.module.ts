import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AggregatorListComponent } from './aggregator-list/aggregator-list.component';
import { AggregatorFormComponent } from './aggregator-form/aggregator-form.component';

const routes: Routes = [
  {
    path: '',
    component: AggregatorListComponent
  },
  {
    path: 'create',
    component: AggregatorFormComponent
  },
  {
    path: 'edit/:aggregatorCode',
    component: AggregatorFormComponent
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AggregatorRoutingModule { }
