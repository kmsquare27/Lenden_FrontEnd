import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BanglaQrCustomerRoutingModule } from './bangla-qr-customer-routing.module';
import {
  BanglaQrCustomerTransactionListComponent
} from "./bangla-qr-customer-transaction-list/bangla-qr-customer-transaction-list.component";
import {
  BanglaQrCustomerTransactionDetailsComponent
} from "./bangla-qr-customer-transaction-details/bangla-qr-customer-transaction-details.component";
import {ConfirmationService} from "primeng/api";
import {TempRequestService} from "../../../core/services/temp-request.service";
import {UIComponentModule} from "../../../uicomponent/uicomponent.module";
import {DynamicDialogModule} from "primeng/dynamicdialog";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {SharedModule} from "../../../shared/shared.module";



@NgModule({
  declarations: [
    BanglaQrCustomerTransactionListComponent,
    BanglaQrCustomerTransactionDetailsComponent,
  ],
  providers: [ConfirmationService, TempRequestService],
  imports: [
    CommonModule,
    BanglaQrCustomerRoutingModule,
    UIComponentModule,
    DynamicDialogModule,
    ReactiveFormsModule,
    FormsModule,
    SharedModule,
  ],
})
export class BanglaQrCustomerModule { }
