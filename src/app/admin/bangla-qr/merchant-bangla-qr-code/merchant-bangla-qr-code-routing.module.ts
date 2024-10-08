import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {RouterModule, Routes} from "@angular/router";
import {MerchantBanglaQrCodeListComponent} from "./merchant-bangla-qr-code-list/merchant-bangla-qr-code-list.component";
import {MerchantBanglaQrCodeFormComponent} from "./merchant-bangla-qr-code-form/merchant-bangla-qr-code-form.component";

const routes: Routes = [
  {
    path: '',
    component: MerchantBanglaQrCodeListComponent
  },
  {
    path: 'create',
    component: MerchantBanglaQrCodeFormComponent
  }
];


@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MerchantBanglaQrCodeRoutingModule { }
