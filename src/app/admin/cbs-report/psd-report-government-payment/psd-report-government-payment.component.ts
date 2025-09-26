import { Component } from '@angular/core';
import { Month, MONTHS } from '../rit-report/rit-report.modal';

@Component({
    selector: 'app-psd-report-government-payment',
    templateUrl: './psd-report-government-payment.component.html',
    styleUrls: ['./psd-report-government-payment.component.scss'],
    standalone: false
})
export class PsdReportGovernmentPaymentComponent {
  constructor() {}
  month: Month[] = MONTHS;
  dummyData = [{}];
}
