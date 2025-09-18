import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-device-info-tab',
  templateUrl: './device-info-tab.component.html',
  styleUrls: ['./device-info-tab.component.scss']
})
export class DeviceInfoTabComponent {
  @Input() userDetails: any = {};

  constructor() { }
}
