import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { STRReportComponent } from './strreport/strreport.component';
import { STRDetailsComponent } from './str-details/str-details.component';

const routes: Routes = [
  {
    path: '',
    component: STRReportComponent,
  },
  {
    path: 'details/:id',
    component: STRDetailsComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class STRReportRoutingModule {}
