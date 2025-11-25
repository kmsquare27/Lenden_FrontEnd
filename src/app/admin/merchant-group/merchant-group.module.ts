import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AccordionModule } from 'primeng/accordion';
import { SharedModule } from 'src/app/shared/shared.module';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';

import { MerchantGroupFormComponent } from './merchant-group-form/merchant-group-form.component';
import { MerchantGroupListComponent } from './merchant-group-list/merchant-group-list.component';
import { MerchantGroupRoutingModule } from './merchant-group-routing.module';

@NgModule({
  declarations: [MerchantGroupFormComponent, MerchantGroupListComponent],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    MerchantGroupRoutingModule,
    AccordionModule,
    SharedModule,
  ],
})
export class MerchantGroupModule {}
