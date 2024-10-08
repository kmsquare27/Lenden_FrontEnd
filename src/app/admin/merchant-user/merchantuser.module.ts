import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MerchantListComponent } from './merchant-list/merchant-list.component';
import { MerchantFormComponent } from './merchant-form/merchant-form.component';
import { MerchantDetailsComponent } from './merchant-details/merchant-details.component';
import { MerchantUserRoutingModule } from './merchantuser-routing.module';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MerchantMenuPermissionComponent } from './merchant-menu-permission/merchant-menu-permission.component';
import { AccordionModule } from 'primeng/accordion';

@NgModule({
  declarations: [
    MerchantListComponent,
    MerchantFormComponent,
    MerchantDetailsComponent,
    MerchantMenuPermissionComponent
  ],
  imports: [
    CommonModule,
    MerchantUserRoutingModule,
    UIComponentModule,
    ReactiveFormsModule,
    FormsModule,
    AccordionModule,
  ]
})
export class MerchantUserModule { }
