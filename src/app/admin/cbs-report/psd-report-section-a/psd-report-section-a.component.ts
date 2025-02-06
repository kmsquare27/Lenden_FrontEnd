import { Component } from '@angular/core';
import { Month, MONTHS } from '../rit-report/rit-report.modal';

@Component({
  selector: 'app-psd-report-section-a',
  templateUrl: './psd-report-section-a.component.html',
  styleUrls: ['./psd-report-section-a.component.scss'],
})
export class PsdReportSectionAComponent {
  constructor() {}
  month: Month[] = MONTHS;
  dummyData = [{}];
}
