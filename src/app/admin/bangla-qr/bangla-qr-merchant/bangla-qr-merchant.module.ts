import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BanglaQrMerchantRoutingModule } from './bangla-qr-merchant-routing.module';
import {ConfirmationService} from "primeng/api";
import {TempRequestService} from "../../../core/services/temp-request.service";
import {UIComponentModule} from "../../../uicomponent/uicomponent.module";
import {DynamicDialogModule} from "primeng/dynamicdialog";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {SharedModule} from "../../../shared/shared.module";
import {
  BanglaQrMerchantTransactionListComponent
} from "./bangla-qr-merchant-transaction-list/bangla-qr-merchant-transaction-list.component";
import {
  BanglaQrMerchantTransactionDetailsComponent
} from "./bangla-qr-merchant-transaction-details/bangla-qr-merchant-transaction-details.component";



@NgModule({
  declarations: [
    BanglaQrMerchantTransactionListComponent,
    BanglaQrMerchantTransactionDetailsComponent,
  ],
  providers: [ConfirmationService, TempRequestService],
  imports: [
    CommonModule,
    BanglaQrMerchantRoutingModule,
    UIComponentModule,
    DynamicDialogModule,
    ReactiveFormsModule,
    FormsModule,
    SharedModule,
  ],
})
export class BanglaQrMerchantModule { }
