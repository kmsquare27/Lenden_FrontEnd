import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { STRReportComponent } from './strreport/strreport.component';

const routes: Routes = [
  {
    path: '',
    component: STRReportComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class STRReportRoutingModule {}
