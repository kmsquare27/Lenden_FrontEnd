import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-reset-pin-history-tab',
  templateUrl: './reset-pin-history-tab.component.html',
  styleUrls: ['./reset-pin-history-tab.component.scss']
})
export class ResetPinHistoryTabComponent {
  @Input() userDetails: any = {};
  @Input() isLoading: boolean = false;

  constructor() { }
}
