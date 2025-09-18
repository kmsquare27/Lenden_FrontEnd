import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-kyc-info-tab',
  templateUrl: './kyc-info-tab.component.html',
  styleUrls: ['./kyc-info-tab.component.scss']
})
export class KycInfoTabComponent {
  @Input() userDetails: any = {};

  constructor() { }
}
