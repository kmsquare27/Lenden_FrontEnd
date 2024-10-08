import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MerchantRegistrationFormComponent } from './merchant-registration-form/merchant-registration-form.component';
import { MerchantRegistrationListComponent } from './merchant-registration-list/merchant-registration-list.component';
import { MerchantRegistrationRoutingModule } from './merchant-registration-routing.module';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { ReactiveFormsModule } from '@angular/forms';



@NgModule({
  declarations: [
    MerchantRegistrationFormComponent,
    MerchantRegistrationListComponent
  ],
  imports: [
    MerchantRegistrationRoutingModule,
    UIComponentModule,
    CommonModule,
    ReactiveFormsModule
  ]
})
export class MerchantRegistrationModule { }
