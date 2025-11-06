import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { STRReportRoutingModule } from './str-report-routing.module';
import { STRReportComponent } from './strreport/strreport.component';

@NgModule({
  declarations: [
    STRReportComponent
  ],
  imports: [CommonModule, STRReportRoutingModule],
})
export class STRReportModule {}
