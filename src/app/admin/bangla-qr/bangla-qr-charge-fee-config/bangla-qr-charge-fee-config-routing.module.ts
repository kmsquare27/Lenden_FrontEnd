import { NgModule } from '@angular/core';
import {RouterModule, Routes} from "@angular/router";
import {
  BanglaQrChargeFeeConfigListComponent
} from "./bangla-qr-charge-fee-config-list/bangla-qr-charge-fee-config-list.component";
import {
  BanglaQrChargeFeeConfigFormComponent
} from "./bangla-qr-charge-fee-config-form/bangla-qr-charge-fee-config-form.component";

const routes: Routes = [
  {
    path: '',
    component: BanglaQrChargeFeeConfigListComponent
  },
  {
    path: 'create',
    component: BanglaQrChargeFeeConfigFormComponent
  },
  {
    path: 'edit/:id',
    component: BanglaQrChargeFeeConfigFormComponent
  },
]
@NgModule({
  declarations: [],
  imports: [
    RouterModule.forChild(routes)
  ],
  exports: [RouterModule]
})
export class BanglaQrChargeFeeConfigRoutingModule { }
