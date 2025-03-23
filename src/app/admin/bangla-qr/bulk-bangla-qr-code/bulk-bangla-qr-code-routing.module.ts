import { NgModule } from '@angular/core';
import {RouterModule, Routes} from "@angular/router";
// import {BulkBanglaQrCodeListComponent} from "./bulk-bangla-qr-code-list/bulk-bangla-qr-code-list.component";
// import {BulkBanglaQrCodeFormComponent} from "./bulk-bangla-qr-code-form/bulk-bangla-qr-code-form.component";
import { BulkQrListComponent } from './bulk-qr-list/bulk-qr-list.component';

const routes: Routes = [
  {
    path: '',
    component: BulkQrListComponent,
  },
  // {
  //   path: 'create',
  //   component: BulkBanglaQrCodeFormComponent
  // }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BulkBanglaQrCodeRoutingModule { }
