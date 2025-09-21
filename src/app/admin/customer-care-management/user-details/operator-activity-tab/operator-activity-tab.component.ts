import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-operator-activity-tab',
  templateUrl: './operator-activity-tab.component.html',
  styleUrls: ['./operator-activity-tab.component.scss']
})
export class OperatorActivityTabComponent {
  @Input() userDetails: any = {};
  @Input() isLoading: boolean = false;

  constructor() { }
}
