import { Component } from '@angular/core';
import { Month, MONTHS } from '../rit-report/rit-report.modal';

@Component({
    selector: 'app-psd-report-section-b',
    templateUrl: './psd-report-section-b.component.html',
    styleUrls: ['./psd-report-section-b.component.scss'],
    standalone: false
})
export class PsdReportSectionBComponent {
  constructor() {}
  month: Month[] = MONTHS;
  dummyData = [{}];
}
