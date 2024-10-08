import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { GlAccountRoutingModule } from './gl-account-routing.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import {GlAccountFormComponent} from "./gl-account-form/gl-account-form.component";
import {GlAccountListComponent} from "./gl-account-list/gl-account-list.component";
import {GlAccountDetailsComponent} from "./gl-account-details/gl-account-details.component";


@NgModule({
  declarations: [
    GlAccountFormComponent,
    GlAccountListComponent,
    GlAccountDetailsComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    GlAccountRoutingModule
  ]
})
export class GlAccountModule { }
