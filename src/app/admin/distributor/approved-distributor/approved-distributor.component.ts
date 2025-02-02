import { Component } from '@angular/core';
import { DISTRIBUTOR_LIST_CONFIGS } from '../distributor.model';

@Component({
  selector: 'app-approved-distributor',
  template:'<app-distributor-list-base [config]="config"></app-distributor-list-base>',
})
export class ApprovedDistributorComponent {
  config = DISTRIBUTOR_LIST_CONFIGS['approved'];
}
