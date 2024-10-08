import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DynamicMenuRoutingModule } from './dynamic-menu-routing.module';
import { DynamicMenuListComponent } from './dynamic-menu-list/dynamic-menu-list.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FieldsetModule } from 'primeng/fieldset';
import { DynamicMenuFormComponent } from './dynamic-menu-form/dynamic-menu-form.component';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { SharedModule } from 'src/app/shared/shared.module';
import { AccordionModule } from 'primeng/accordion';

@NgModule({
  declarations: [
    DynamicMenuListComponent,
    DynamicMenuFormComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    FieldsetModule,
    UIComponentModule,
    AccordionModule,
    DynamicMenuRoutingModule
  ]
})
export class DynamicMenuModule { }
