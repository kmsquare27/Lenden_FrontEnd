import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-profile-limit-tab',
  templateUrl: './profile-limit-tab.component.html',
  styleUrls: ['./profile-limit-tab.component.scss']
})
export class ProfileLimitTabComponent {
  @Input() profileLimits: any[] = [];

  selectedPeriod: string = 'daily';

  constructor() { }

  setPeriod(period: string): void {
    this.selectedPeriod = period;
    // Here you would typically fetch data for the selected period
  }
}
