import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SubTypeRoutingModule } from './subtype-routing.module';
import { SubTypeListComponent } from './subtype-list/subtype-list.component';
import { SubTypeFormComponent } from './subtype-form/subtype-form.component';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [SubTypeListComponent, SubTypeFormComponent],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    SharedModule,
    SubTypeRoutingModule,
  ],
})
export class SubTypeModule {}
