import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BanglaQrChargeFeeConfigRoutingModule } from './bangla-qr-charge-fee-config-routing.module';
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {UIComponentModule} from "../../../uicomponent/uicomponent.module";
import {
  TransactionConfigSelectorRoutingModule
} from "../../transaction/transaction-config-selector/transaction-config-selector-routing.module";
import {SharedModule} from "../../../shared/shared.module";
import {
  BanglaQrChargeFeeConfigListComponent
} from "./bangla-qr-charge-fee-config-list/bangla-qr-charge-fee-config-list.component";
import {
  BanglaQrChargeFeeConfigFormComponent
} from "./bangla-qr-charge-fee-config-form/bangla-qr-charge-fee-config-form.component";



@NgModule({
  declarations: [
    BanglaQrChargeFeeConfigListComponent,
    BanglaQrChargeFeeConfigFormComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    BanglaQrChargeFeeConfigRoutingModule,
    SharedModule,
  ]
})
export class BanglaQrChargeFeeConfigModule { }
