import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AggregatorRoutingModule } from './aggregator-routing.module';
import { AggregatorListComponent } from './aggregator-list/aggregator-list.component';
import { AggregatorFormComponent } from './aggregator-form/aggregator-form.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';


@NgModule({
  declarations: [
    AggregatorListComponent,
    AggregatorFormComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    AggregatorRoutingModule
  ]
})
export class AggregatorModule { }
