import { Component } from '@angular/core';
import { DynamicDialogConfig } from 'primeng/dynamicdialog';

@Component({
    selector: 'app-distributor-emoney-table-details',
    templateUrl: './distributor-emoney-table-details.component.html',
    styleUrls: ['./distributor-emoney-table-details.component.scss'],
    standalone: false
})
export class DistributorEmoneyTableDetailsComponent {
  constructor(public dialogConfig: DynamicDialogConfig) {}
}
