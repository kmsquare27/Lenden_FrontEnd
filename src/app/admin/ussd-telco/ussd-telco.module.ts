import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UssdTelcoRoutingModule } from './ussd-telco-routing.module';
import {TelcoReportComponent} from "./telco-report/telco-report.component";
import {TableModule} from "primeng/table";
import {CheckboxModule} from "primeng/checkbox";
import {DropdownModule} from "primeng/dropdown";
import {InputTextModule} from "primeng/inputtext";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {UIComponentModule} from "../../uicomponent/uicomponent.module";
import {SharedModule} from "../../shared/shared.module";



@NgModule({
  declarations: [TelcoReportComponent],
  imports: [
    CommonModule,
    FormsModule,
    UssdTelcoRoutingModule,
    TableModule,
    CheckboxModule,
    DropdownModule,
    InputTextModule,
    ReactiveFormsModule,
    UIComponentModule,
    SharedModule
  ]
})
export class UssdTelcoModule { }
