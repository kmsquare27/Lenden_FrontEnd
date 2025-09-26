import { Component } from '@angular/core';
import { DISTRIBUTOR_LIST_CONFIGS } from '../distributor.model';

@Component({
    selector: 'app-pending-distributor',
    template: '<app-distributor-list-base [config]="config"></app-distributor-list-base>',
    standalone: false
})
export class PendingDistributorComponent {
  config = DISTRIBUTOR_LIST_CONFIGS['pending'];
}
