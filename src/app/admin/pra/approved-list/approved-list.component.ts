import { Component } from '@angular/core';
import { PRA_LIST_CONFIGS } from '../pra.model';

@Component({
    selector: 'app-approved-list',
    template: '<app-pra-list-base [config]="config"></app-pra-list-base>',
    standalone: false
})
export class ApprovedListComponent {
  config = PRA_LIST_CONFIGS['approved'];
}
