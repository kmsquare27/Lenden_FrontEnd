import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { TopupHeadtitleFormComponent } from './topup-headtitle-form/topup-headtitle-form.component';
import { TopupHeadtitleListComponent } from './topup-headtitle-list/topup-headtitle-list.component';
import { TopupHeadtitleRoutingModule } from './topup-headtitle-routing.module';


@NgModule({
  declarations: [
    TopupHeadtitleFormComponent,
    TopupHeadtitleListComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    TopupHeadtitleRoutingModule
  ]
})
export class TopupHeadtitleModule { }
