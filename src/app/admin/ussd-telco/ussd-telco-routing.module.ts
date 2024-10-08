import { NgModule } from '@angular/core';
import {RouterModule, Routes} from "@angular/router";
import {TelcoReportComponent} from "./telco-report/telco-report.component";

const routes: Routes = [
  {
    path: '',
    component: TelcoReportComponent
  }
];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class UssdTelcoRoutingModule { }
