import { Component } from '@angular/core';

import { DISTRIBUTOR_LIST_CONFIGS } from '../distributor.model';

@Component({
  selector: 'app-approved-distributor',
  templateUrl: '../shared/distributor-list-base/distributor-list-base.component.html',
})
export class ApprovedDistributorComponent {
  config = DISTRIBUTOR_LIST_CONFIGS['approved'];
}
