import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BulkBanglaQrCodeRoutingModule } from './bulk-bangla-qr-code-routing.module';
import {UIComponentModule} from "../../../uicomponent/uicomponent.module";
import {DynamicDialogModule} from "primeng/dynamicdialog";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {SharedModule} from "../../../shared/shared.module";
import {BulkBanglaQrCodeListComponent} from "./bulk-bangla-qr-code-list/bulk-bangla-qr-code-list.component";
import {BulkBanglaQrCodeFormComponent} from "./bulk-bangla-qr-code-form/bulk-bangla-qr-code-form.component";
import { BulkQrListComponent } from './bulk-qr-list/bulk-qr-list.component';



@NgModule({
  declarations: [
    BulkBanglaQrCodeListComponent,
    BulkBanglaQrCodeFormComponent,
    BulkQrListComponent,
  ],
  imports: [
    CommonModule,
    BulkBanglaQrCodeRoutingModule,
    UIComponentModule,
    DynamicDialogModule,
    ReactiveFormsModule,
    FormsModule,
    SharedModule,
  ],
})
export class BulkBanglaQrCodeModule {}
