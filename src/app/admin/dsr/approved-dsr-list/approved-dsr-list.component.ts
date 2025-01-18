import { Component } from '@angular/core';
import { DSR_LIST_CONFIGS } from '../dsr.model';
@Component({
  selector: 'app-all-dsr-list',
  template: '<app-dsr-list-base [config]="config"></app-dsr-list-base>',
})
export class ApprovedDsrListComponent {
  config = DSR_LIST_CONFIGS['approved'];
}
