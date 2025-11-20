import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from 'src/app/shared/shared.module';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';

import { GlAccountDetailsComponent } from './gl-account-details/gl-account-details.component';
import { GlAccountFormComponent } from './gl-account-form/gl-account-form.component';
import { GlAccountListComponent } from './gl-account-list/gl-account-list.component';
import { GlAccountRoutingModule } from './gl-account-routing.module';

@NgModule({
  declarations: [GlAccountFormComponent, GlAccountListComponent, GlAccountDetailsComponent],
  imports: [GlAccountRoutingModule, UIComponentModule, CommonModule, FormsModule, ReactiveFormsModule, SharedModule],
})
export class GlAccountModule {}
