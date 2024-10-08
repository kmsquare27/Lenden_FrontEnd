import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MerchantGroupRoutingModule } from './merchant-group-routing.module';
import { MerchantGroupFormComponent } from './merchant-group-form/merchant-group-form.component';
import { MerchantGroupListComponent } from './merchant-group-list/merchant-group-list.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { AccordionModule } from 'primeng/accordion';


@NgModule({
  declarations: [
    MerchantGroupFormComponent,
    MerchantGroupListComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    MerchantGroupRoutingModule,
    AccordionModule
  ]
})
export class MerchantGroupModule { }
