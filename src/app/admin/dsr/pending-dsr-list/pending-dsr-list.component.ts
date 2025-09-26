import { Component } from '@angular/core';
import { DSR_LIST_CONFIGS } from '../dsr.model';

@Component({
    selector: 'app-all-dsr-list',
    template: '<app-dsr-list-base [config]="config"></app-dsr-list-base>',
    standalone: false
})
export class PendingDsrListComponent {
  config = DSR_LIST_CONFIGS['pending'];
}
