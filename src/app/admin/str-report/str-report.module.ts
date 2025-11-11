import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { STRReportRoutingModule } from './str-report-routing.module';
import { STRReportComponent } from './strreport/strreport.component';
import { STRDetailsComponent } from './str-details/str-details.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { ReceiveReportModalComponent } from './receive-report-modal/receive-report-modal.component';

@NgModule({
  declarations: [STRDetailsComponent],
  imports: [
    CommonModule,
    STRReportRoutingModule,
    STRReportComponent,
    FormsModule,
    SharedModule,
    ReceiveReportModalComponent,
  ],
})
export class STRReportModule {}
