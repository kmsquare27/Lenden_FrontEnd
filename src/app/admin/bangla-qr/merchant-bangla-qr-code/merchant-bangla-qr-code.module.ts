import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MerchantBanglaQrCodeRoutingModule } from './merchant-bangla-qr-code-routing.module';
import {UIComponentModule} from "../../../uicomponent/uicomponent.module";
import {DynamicDialogModule} from "primeng/dynamicdialog";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {SharedModule} from "../../../shared/shared.module";
import {MerchantBanglaQrCodeListComponent} from "./merchant-bangla-qr-code-list/merchant-bangla-qr-code-list.component";
import {MerchantBanglaQrCodeFormComponent} from "./merchant-bangla-qr-code-form/merchant-bangla-qr-code-form.component";



@NgModule({
  declarations: [
    MerchantBanglaQrCodeListComponent,
    MerchantBanglaQrCodeFormComponent
  ],
  imports: [
    CommonModule,
    MerchantBanglaQrCodeRoutingModule,
    UIComponentModule,
    DynamicDialogModule,
    ReactiveFormsModule,
    FormsModule,
    SharedModule,
  ]
})
export class MerchantBanglaQrCodeModule { }
