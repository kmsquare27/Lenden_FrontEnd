import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { STRReportComponent } from './strreport/strreport.component';
import { STRDetailsComponent } from './str-details/str-details.component';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'agent',
    pathMatch: 'full',
  },
  {
    path: 'agent',
    component: STRReportComponent,
    data: { userType: 3, breadcrumb: 'Agent STR Reports' },
  },
  {
    path: 'merchant',
    component: STRReportComponent,
    data: { userType: 2, breadcrumb: 'Merchant STR Reports' },
  },
  {
    path: 'agent/details/:id',
    component: STRDetailsComponent,
    data: { userType: 3, breadcrumb: 'Agent STR Details' },
  },
  {
    path: 'merchant/details/:id',
    component: STRDetailsComponent,
    data: { userType: 2, breadcrumb: 'Merchant STR Details' },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class STRReportRoutingModule {}
