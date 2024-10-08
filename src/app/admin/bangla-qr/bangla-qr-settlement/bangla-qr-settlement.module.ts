import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BanglaQrSettlementRoutingModule } from './bangla-qr-settlement-routing.module';
import {BanglaQrSettlementListComponent} from "./bangla-qr-settlement-list/bangla-qr-settlement-list.component";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {UIComponentModule} from "../../../uicomponent/uicomponent.module";
import {DialogModule} from "primeng/dialog";
import {SharedModule} from "../../../shared/shared.module";



@NgModule({
  declarations: [BanglaQrSettlementListComponent],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    DialogModule,
    SharedModule,
    BanglaQrSettlementRoutingModule
  ]
})
export class BanglaQrSettlementModule { }

